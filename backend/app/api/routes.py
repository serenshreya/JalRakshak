import csv
import io
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, WebSocket, WebSocketDisconnect, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.analysis.classifier import ensure_default_baselines
from app.collectors.service import collect_dataset
from app.auth.security import (
    SESSION_COOKIE_NAME,
    create_user_session,
    generate_device_api_key,
    get_current_user_optional,
    hash_token,
    record_audit,
    require_roles,
    revoke_session,
    verify_device_key,
    verify_password,
)
from app.config import get_settings
from app.database import get_db
from app.middleware.security import rate_limiter
from app.models import (
    Alert,
    AlertEvent,
    AuditLog,
    CalibrationBaseline,
    Dataset,
    Device,
    Diagnostic,
    Drain,
    Experiment,
    Feedback,
    Reading,
    User,
)
from app.schemas import (
    AlertTransitionRequest,
    CalibrationUpdateItem,
    DeviceCreateRequest,
    ExperimentCreateRequest,
    FeedbackCreateRequest,
    IngestPayload,
    LoginRequest,
)
from app.services.ingestion import ingest_reading
from app.ws.hub import load_replay_frames, ws_hub

router = APIRouter()
ALLOWED_TRANSITIONS: dict[str, set[str]] = {
    "NEW": {"ACKNOWLEDGED", "DISPATCHED", "RESOLVED", "FALSE_ALARM"},
    "ACKNOWLEDGED": {"DISPATCHED", "RESOLVED", "FALSE_ALARM"},
    "DISPATCHED": {"RESOLVED", "FALSE_ALARM"},
    "RESOLVED": set(),
    "FALSE_ALARM": set(),
}


def _client_ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


def _csv_safe(value: object) -> str:
    s = str(value)
    if s and s[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + s
    return s


@router.get("/api/health")
def health(db: Session = Depends(get_db)):
    settings = get_settings()
    now = datetime.now(timezone.utc)
    devices = db.query(Device).all()
    offline_raised = 0
    for dev in devices:
        if dev.last_seen is not None:
            last = dev.last_seen.replace(tzinfo=timezone.utc) if dev.last_seen.tzinfo is None else dev.last_seen
            if (now - last).total_seconds() > settings.device_offline_seconds and dev.status != "OFFLINE":
                dev.status = "OFFLINE"
                offline_raised += 1
    if offline_raised:
        db.commit()

    return {
        "status": "ok",
        "expo_mode": settings.expo_mode,
        "devices_total": len(devices),
        "devices_online": sum(1 for d in devices if d.status == "ONLINE"),
        "timestamp_utc": now.isoformat(),
    }


@router.post("/api/auth/login")
def login(
    body: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    ip = _client_ip(request)
    rate_limiter.check(f"login:{ip}", max_requests=10, window_seconds=60)
    user = db.query(User).filter(User.email == body.email.strip().lower()).first()
    if not user or not verify_password(body.password, user.password_hash):
        record_audit(db, user_id=None, action="LOGIN_FAILED", target=body.email, ip_address=ip)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = create_user_session(db, user)
    settings = get_settings()
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite=settings.cookie_samesite,
        secure=not settings.expo_mode and settings.env == "production",
        max_age=settings.session_ttl_minutes * 60,
        path="/",
    )
    record_audit(db, user_id=user.id, action="LOGIN_SUCCESS", target=user.email, ip_address=ip)
    return {"id": user.id, "email": user.email, "role": user.role}


@router.post("/api/auth/logout")
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user_optional),
):
    token = request.cookies.get(SESSION_COOKIE_NAME)
    revoke_session(db, token)
    response.delete_cookie(SESSION_COOKIE_NAME, path="/")
    if user:
        record_audit(db, user_id=user.id, action="LOGOUT", target=user.email, ip_address=_client_ip(request))
    return {"ok": True}


@router.get("/api/auth/me")
def me(user: User | None = Depends(get_current_user_optional)):
    if user is None:
        return {"authenticated": False, "user": None}
    return {"authenticated": True, "user": {"id": user.id, "email": user.email, "role": user.role}}


@router.post("/api/ingest")
async def ingest(
    payload: IngestPayload,
    request: Request,
    device: Device = Depends(verify_device_key),
    db: Session = Depends(get_db),
):
    rate_limiter.check(f"ingest:{device.id}", max_requests=120, window_seconds=60)
    reading, diag, analysis, alert_obj = ingest_reading(db, device, payload)

    event = {
        "type": "telemetry",
        "device_id": device.id,
        "mode": reading.mode,
        "ts_utc": reading.ts_utc.isoformat(),
        "upstream_cm": reading.upstream_cm,
        "downstream_cm": reading.downstream_cm,
        "tank_cm": reading.tank_cm,
        "road_wet": reading.road_wet,
        "pump_state": reading.pump_state,
        "servo_state": reading.servo_state,
        "diagnosis": analysis.result,
        "headline": analysis.headline,
        "overflow_risk": analysis.overflow_risk,
        "discharge_lpm": analysis.discharge_lpm,
        "time_to_overflow_min": analysis.time_to_overflow_min,
        "time_to_overflow_note": analysis.time_to_overflow_note,
        "rules_fired": [
            {
                "rule": r.rule,
                "observed": r.observed,
                "threshold": r.threshold,
                "passed": r.passed,
            }
            for r in analysis.rules_fired
        ],
        "alert_id": alert_obj.id if alert_obj else None,
    }
    await ws_hub.broadcast_dashboard(event)
    cmds = ws_hub.pop_pending_commands(device.id)
    return {
        "reading_id": reading.id,
        "diagnostic_id": diag.id,
        "result": analysis.result,
        "overflow_risk": analysis.overflow_risk,
        "discharge_lpm": analysis.discharge_lpm,
        "pending_commands": cmds,
    }


@router.get("/api/readings")
def list_readings(
    device_id: str | None = None,
    mode: str | None = None,
    limit: int = Query(default=60, ge=1, le=500),
    db: Session = Depends(get_db),
):
    q = db.query(Reading)
    if device_id:
        q = q.filter(Reading.device_id == device_id)
    if mode:
        q = q.filter(Reading.mode == mode)
    rows = q.order_by(Reading.ts_utc.desc(), Reading.id.desc()).limit(limit).all()
    return [
        {
            "id": r.id,
            "device_id": r.device_id,
            "ts_utc": r.ts_utc.isoformat(),
            "upstream_cm": r.upstream_cm,
            "downstream_cm": r.downstream_cm,
            "tank_cm": r.tank_cm,
            "road_wet": r.road_wet,
            "pump_state": r.pump_state,
            "servo_state": r.servo_state,
            "mode": r.mode,
        }
        for r in reversed(rows)
    ]


@router.get("/api/drains")
def list_drains(db: Session = Depends(get_db)):
    drains = db.query(Drain).all()
    devices = {d.id: d for d in db.query(Device).all()}
    return [
        {
            "id": dr.id,
            "device_id": dr.device_id,
            "name": dr.name,
            "lat": dr.lat,
            "lng": dr.lng,
            "is_demo": dr.is_demo,
            "device_status": devices[dr.device_id].status if dr.device_id in devices else "UNKNOWN",
            "last_seen": (
                devices[dr.device_id].last_seen.isoformat()
                if dr.device_id in devices and devices[dr.device_id].last_seen
                else None
            ),
        }
        for dr in drains
    ]


@router.get("/api/diagnostics")
def list_diagnostics(
    device_id: str | None = None,
    mode: str | None = None,
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    q = db.query(Diagnostic)
    if device_id:
        q = q.filter(Diagnostic.device_id == device_id)
    if mode:
        q = q.filter(Diagnostic.mode == mode)
    rows = q.order_by(Diagnostic.started_at.desc(), Diagnostic.id.desc()).limit(limit).all()
    return [
        {
            "id": d.id,
            "device_id": d.device_id,
            "started_at": d.started_at.isoformat(),
            "recovery_time_s": d.recovery_time_s,
            "discharge_lpm": d.discharge_lpm,
            "result": d.result,
            "confidence_note": d.confidence_note,
            "mode": d.mode,
        }
        for d in rows
    ]


@router.post("/api/devices/{device_id}/commands/test")
async def command_test_pulse(
    device_id: str,
    request: Request,
    user: User = Depends(require_roles("operator", "admin")),
    db: Session = Depends(get_db),
):
    dev = db.query(Device).filter(Device.id == device_id).first()
    if not dev:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Device not found")
    cmd = {
        "command": "RUN_AHDM_TEST",
        "requested_by": user.email,
        "ts_utc": datetime.now(timezone.utc).isoformat(),
    }
    sent_ws = await ws_hub.send_device_command(device_id, cmd)
    record_audit(db, user_id=user.id, action="COMMAND_TEST_PULSE", target=device_id, ip_address=_client_ip(request))
    return {"queued": True, "delivered_over_ws": sent_ws, "device_id": device_id}


@router.get("/api/alerts")
def list_alerts(
    status_filter: str | None = Query(default=None, alias="status"),
    priority: str | None = None,
    drain_id: str | None = None,
    mode: str | None = None,
    search: str | None = None,
    limit: int = Query(default=100, ge=1, le=200),
    db: Session = Depends(get_db),
):
    q = db.query(Alert)
    if status_filter:
        q = q.filter(Alert.status == status_filter)
    if priority:
        q = q.filter(Alert.priority == priority)
    if drain_id:
        q = q.filter(Alert.drain_id == drain_id)
    if mode:
        q = q.filter(Alert.mode == mode)
    if search:
        term = f"%{search.strip()}%"
        q = q.filter(Alert.drain_id.ilike(term) | Alert.condition.ilike(term))
    rows = q.order_by(Alert.updated_at.desc(), Alert.id.desc()).limit(limit).all()
    return [
        {
            "id": a.id,
            "drain_id": a.drain_id,
            "diagnostic_id": a.diagnostic_id,
            "priority": a.priority,
            "status": a.status,
            "condition": a.condition,
            "upstream_cm": a.upstream_cm,
            "downstream_cm": a.downstream_cm,
            "discharge_lpm": a.discharge_lpm,
            "recommended_action": a.recommended_action,
            "mode": a.mode,
            "created_at": a.created_at.isoformat(),
            "updated_at": a.updated_at.isoformat(),
            "events": [
                {
                    "id": e.id,
                    "from_status": e.from_status,
                    "to_status": e.to_status,
                    "note": e.note,
                    "ts": e.ts.isoformat(),
                }
                for e in a.events
            ],
        }
        for a in rows
    ]


@router.patch("/api/alerts/{alert_id}")
def transition_alert(
    alert_id: int,
    body: AlertTransitionRequest,
    request: Request,
    user: User = Depends(require_roles("operator", "admin")),
    db: Session = Depends(get_db),
):
    alert_obj = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alert not found")
    allowed = ALLOWED_TRANSITIONS.get(alert_obj.status, set())
    if body.to_status not in allowed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot transition alert from {alert_obj.status} to {body.to_status}",
        )
    prev = alert_obj.status
    alert_obj.status = body.to_status
    alert_obj.updated_at = datetime.now(timezone.utc)
    db.add(
        AlertEvent(
            alert_id=alert_obj.id,
            user_id=user.id,
            from_status=prev,
            to_status=body.to_status,
            note=body.note.strip(),
        )
    )
    db.commit()
    record_audit(
        db,
        user_id=user.id,
        action=f"ALERT_{body.to_status}",
        target=f"alert:{alert_id}",
        ip_address=_client_ip(request),
    )
    return {"id": alert_obj.id, "status": alert_obj.status, "updated_at": alert_obj.updated_at.isoformat()}


@router.get("/api/alerts/export.csv")
def export_alerts_csv(db: Session = Depends(get_db)):
    rows = db.query(Alert).order_by(Alert.id.desc()).limit(500).all()
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        [
            "id",
            "drain_id",
            "priority",
            "status",
            "condition",
            "upstream_cm",
            "downstream_cm",
            "discharge_lpm",
            "mode",
            "recommended_action",
            "created_at",
        ]
    )
    for a in rows:
        writer.writerow(
            [
                a.id,
                _csv_safe(a.drain_id),
                _csv_safe(a.priority),
                _csv_safe(a.status),
                _csv_safe(a.condition),
                a.upstream_cm,
                a.downstream_cm,
                a.discharge_lpm,
                _csv_safe(a.mode),
                _csv_safe(a.recommended_action),
                a.created_at.isoformat(),
            ]
        )
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="jalrakshak-alerts.csv"'},
    )


@router.get("/api/replay/frames")
def replay_frames():
    return {"mode": "REPLAY", "note": "Recorded/fixture sequence — not live sensor data.", "frames": load_replay_frames()}


@router.get("/api/datasets")
def list_datasets(db: Session = Depends(get_db)):
    rows = db.query(Dataset).all()
    return [
        {
            "id": ds.id,
            "name": ds.name,
            "source_url": ds.source_url,
            "licence": ds.licence,
            "attribution": ds.attribution,
            "status": ds.status,
            "last_retrieved": ds.last_retrieved.isoformat() if ds.last_retrieved else None,
        }
        for ds in rows
    ]


@router.post("/api/admin/datasets/{dataset_name}/toggle")
def toggle_dataset_source(
    dataset_name: str,
    request: Request,
    user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    ds = db.query(Dataset).filter(Dataset.name == dataset_name).first()
    if not ds:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dataset not found")
    ds.status = "disabled" if ds.status != "disabled" else "enabled"
    db.commit()
    record_audit(
        db,
        user_id=user.id,
        action=f"DATASET_{ds.status.upper()}",
        target=dataset_name,
        ip_address=_client_ip(request),
    )
    return {"name": ds.name, "status": ds.status}


@router.post("/api/admin/datasets/{dataset_name}/refresh")
def refresh_dataset_source(
    dataset_name: str,
    _user: User = Depends(require_roles("admin", "operator")),
    db: Session = Depends(get_db),
):
    return collect_dataset(db, dataset_name)


@router.get("/api/experiments")
def list_experiments(db: Session = Depends(get_db)):
    rows = db.query(Experiment).order_by(Experiment.code.asc(), Experiment.run_number.asc()).all()
    return [
        {
            "id": e.id,
            "code": e.code,
            "condition": e.condition,
            "run_number": e.run_number,
            "measured_values": e.measured_values,
            "passive_result": e.passive_result,
            "active_result": e.active_result,
            "ground_truth": e.ground_truth,
            "recorded_at": e.recorded_at.isoformat(),
        }
        for e in rows
    ]


@router.post("/api/experiments", status_code=status.HTTP_201_CREATED)
def create_experiment(
    body: ExperimentCreateRequest,
    request: Request,
    user: User = Depends(require_roles("operator", "admin")),
    db: Session = Depends(get_db),
):
    exp = Experiment(
        code=body.code,
        condition=body.condition,
        run_number=body.run_number,
        measured_values=body.measured_values,
        passive_result=body.passive_result,
        active_result=body.active_result,
        ground_truth=body.ground_truth,
    )
    db.add(exp)
    db.commit()
    db.refresh(exp)
    record_audit(
        db,
        user_id=user.id,
        action="EXPERIMENT_RECORDED",
        target=f"{exp.code}-run-{exp.run_number}",
        ip_address=_client_ip(request),
    )
    return {"id": exp.id, "code": exp.code, "run_number": exp.run_number}


@router.get("/api/admin/calibration")
def get_calibration(
    device_id: str | None = None,
    _user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    q = db.query(CalibrationBaseline)
    if device_id:
        q = q.filter(CalibrationBaseline.device_id == device_id)
    rows = q.all()
    return [
        {
            "id": c.id,
            "device_id": c.device_id,
            "parameter": c.parameter,
            "value": c.value,
            "unit": c.unit,
            "source_experiment": c.source_experiment,
            "set_at": c.set_at.isoformat(),
        }
        for c in rows
    ]


@router.put("/api/admin/calibration")
def update_calibration(
    item: CalibrationUpdateItem,
    request: Request,
    user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    row = (
        db.query(CalibrationBaseline)
        .filter(
            CalibrationBaseline.device_id == item.device_id,
            CalibrationBaseline.parameter == item.parameter,
        )
        .first()
    )
    now = datetime.now(timezone.utc)
    if row:
        row.value = item.value
        row.unit = item.unit
        row.source_experiment = item.source_experiment
        row.set_by = user.id
        row.set_at = now
    else:
        db.add(
            CalibrationBaseline(
                device_id=item.device_id,
                parameter=item.parameter,
                value=item.value,
                unit=item.unit,
                source_experiment=item.source_experiment,
                set_by=user.id,
                set_at=now,
            )
        )
    db.commit()
    record_audit(
        db,
        user_id=user.id,
        action="CALIBRATION_UPDATED",
        target=f"{item.device_id}:{item.parameter}",
        ip_address=_client_ip(request),
    )
    return {"ok": True}


@router.post("/api/admin/devices", status_code=status.HTTP_201_CREATED)
def register_device(
    body: DeviceCreateRequest,
    request: Request,
    user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    if db.query(Device).filter(Device.id == body.id).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Device ID already registered")
    raw_key, key_hash = generate_device_api_key()
    db.add(
        Device(
            id=body.id,
            name=body.name,
            location=body.location,
            api_key_hash=key_hash,
            status="OFFLINE",
            fw_version="0.1.0",
        )
    )
    db.add(
        Drain(
            id=body.id,
            device_id=body.id,
            name=body.name,
            lat=body.lat,
            lng=body.lng,
            is_demo=body.is_demo,
        )
    )
    ensure_default_baselines(db, body.id)
    db.commit()
    record_audit(db, user_id=user.id, action="DEVICE_CREATED", target=body.id, ip_address=_client_ip(request))
    return {"id": body.id, "api_key_once": raw_key}


@router.post("/api/admin/devices/{device_id}/rotate-key")
def rotate_device_key(
    device_id: str,
    request: Request,
    user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    dev = db.query(Device).filter(Device.id == device_id).first()
    if not dev:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Device not found")
    raw_key, key_hash = generate_device_api_key()
    dev.api_key_hash = key_hash
    db.commit()
    record_audit(db, user_id=user.id, action="DEVICE_KEY_ROTATED", target=device_id, ip_address=_client_ip(request))
    return {"id": device_id, "api_key_once": raw_key}


@router.get("/api/admin/audit")
def list_audit_log(
    limit: int = Query(default=100, ge=1, le=500),
    _user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    rows = db.query(AuditLog).order_by(AuditLog.ts.desc(), AuditLog.id.desc()).limit(limit).all()
    return [
        {
            "id": a.id,
            "user_id": a.user_id,
            "action": a.action,
            "target": a.target,
            "ts": a.ts.isoformat(),
            "ip_hash": a.ip_hash,
        }
        for a in rows
    ]


@router.post("/api/feedback", status_code=status.HTTP_201_CREATED)
def submit_feedback(
    body: FeedbackCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    rate_limiter.check(f"feedback:{_client_ip(request)}", max_requests=10, window_seconds=60)
    fb = Feedback(
        message=body.message.strip(),
        contact_optional=body.contact_optional.strip() if body.contact_optional else None,
    )
    db.add(fb)
    db.commit()
    db.refresh(fb)
    return {"id": fb.id, "received": True}


@router.websocket("/ws/live")
async def ws_live(websocket: WebSocket):
    await ws_hub.connect_dashboard(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_hub.disconnect_dashboard(websocket)


@router.websocket("/ws/device/{device_id}")
async def ws_device(
    websocket: WebSocket,
    device_id: str,
    db: Session = Depends(get_db),
):
    raw_key = websocket.headers.get("x-device-key")
    dev = db.query(Device).filter(Device.id == device_id).first()
    if not raw_key or not dev or hash_token(raw_key) != dev.api_key_hash:
        await websocket.close(code=4401)
        return
    await ws_hub.connect_device(device_id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_hub.disconnect_device(device_id)
