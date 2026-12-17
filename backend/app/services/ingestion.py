from datetime import datetime, timedelta, timezone
from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.analysis.classifier import AnalysisResult, classify_reading, ensure_default_baselines
from app.models import Alert, AlertEvent, Device, Diagnostic, Drain, Reading
from app.schemas import IngestPayload

MAX_STALE_SECONDS = 300
MAX_FUTURE_SKEW_SECONDS = 60


def ingest_reading(
    db: Session,
    device: Device,
    payload: IngestPayload,
) -> tuple[Reading, Diagnostic, AnalysisResult, Alert | None]:
    if payload.device_id != device.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Device API key does not match payload device_id.",
        )

    ts = payload.ts_utc
    if ts.tzinfo is None:
        ts = ts.replace(tzinfo=timezone.utc)
    now = datetime.now(timezone.utc)

    if ts < now - timedelta(seconds=MAX_STALE_SECONDS) and payload.mode == "LIVE":
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Timestamp too old (> 300 s); reading rejected to prevent replay.",
        )
    if ts > now + timedelta(seconds=MAX_FUTURE_SKEW_SECONDS):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Timestamp exceeds allowed future clock skew (+60 s).",
        )

    ensure_default_baselines(db, device.id)

    recent = (
        db.query(Reading)
        .filter(Reading.device_id == device.id, Reading.mode == payload.mode)
        .order_by(Reading.ts_utc.desc(), Reading.id.desc())
        .limit(10)
        .all()
    )

    reading = Reading(
        device_id=device.id,
        ts_utc=ts,
        upstream_cm=payload.upstream_cm,
        downstream_cm=payload.downstream_cm,
        tank_cm=payload.tank_cm,
        road_wet=payload.road_wet,
        pump_state=payload.pump_state,
        servo_state=payload.servo_state,
        mode=payload.mode,
        seq_no=payload.seq_no,
    )
    db.add(reading)
    try:
        db.flush()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Duplicate sequence number for this device (replay rejected).",
        ) from exc

    device.last_seen = now
    device.status = "ONLINE"
    device.fw_version = payload.fw_version

    analysis = classify_reading(
        db,
        device.id,
        reading,
        recent,
        recovery_time_s=payload.recovery_time_s,
    )

    diag = Diagnostic(
        device_id=device.id,
        started_at=ts,
        recovery_time_s=payload.recovery_time_s,
        discharge_lpm=analysis.discharge_lpm,
        result=analysis.result,
        confidence_note=analysis.confidence_note,
        mode=payload.mode,
    )
    db.add(diag)
    db.flush()

    alert_obj: Alert | None = None
    drain = db.query(Drain).filter(Drain.device_id == device.id).first()
    if drain:
        if analysis.result in ("SUSPECTED_BLOCKAGE", "BACKWATER", "INCONCLUSIVE", "SENSOR_FAULT"):
            existing = (
                db.query(Alert)
                .filter(
                    Alert.drain_id == drain.id,
                    Alert.mode == payload.mode,
                    Alert.status.in_(["NEW", "ACKNOWLEDGED", "DISPATCHED"]),
                )
                .order_by(Alert.id.desc())
                .first()
            )
            action_text = _recommended_action(analysis.result, payload.road_wet)
            if existing:
                existing.upstream_cm = payload.upstream_cm
                existing.downstream_cm = payload.downstream_cm
                existing.discharge_lpm = analysis.discharge_lpm
                existing.priority = analysis.overflow_risk
                existing.condition = analysis.result
                existing.recommended_action = action_text
                existing.updated_at = now
                alert_obj = existing
            else:
                alert_obj = Alert(
                    drain_id=drain.id,
                    diagnostic_id=diag.id,
                    priority=analysis.overflow_risk,
                    status="NEW",
                    condition=analysis.result,
                    upstream_cm=payload.upstream_cm,
                    downstream_cm=payload.downstream_cm,
                    discharge_lpm=analysis.discharge_lpm,
                    recommended_action=action_text,
                    mode=payload.mode,
                    created_at=now,
                    updated_at=now,
                )
                db.add(alert_obj)
                db.flush()
                db.add(
                    AlertEvent(
                        alert_id=alert_obj.id,
                        user_id=None,
                        from_status="NONE",
                        to_status="NEW",
                        note=f"Automated flag: {analysis.headline}",
                    )
                )
        elif analysis.result == "NORMAL":
            open_alerts = (
                db.query(Alert)
                .filter(
                    Alert.drain_id == drain.id,
                    Alert.mode == payload.mode,
                    Alert.status == "NEW",
                )
                .all()
            )
            for al in open_alerts:
                al.recommended_action = (
                    "Condition cleared automatically on baseline return; human confirmation required."
                )
                al.updated_at = now

    db.commit()
    db.refresh(reading)
    db.refresh(diag)
    if alert_obj:
        db.refresh(alert_obj)
    return reading, diag, analysis, alert_obj


def _recommended_action(result: str, road_wet: bool) -> str:
    if result == "SENSOR_FAULT":
        return "Inspect HC-SR04 wiring, voltage dividers, and moisture clearance."
    if result == "INCONCLUSIVE":
        return "Signals disagree; dispatch field crew for visual grate and chamber inspection."
    if result == "BACKWATER":
        return "Check downstream outfall/trunk level before opening upstream line."
    if result == "SUSPECTED_BLOCKAGE" and road_wet:
        return "Clear surface leaves/plastic from roadside grate inlet."
    return "Inspect underground connecting pipe / chamber for sediment or plastic obstruction."
