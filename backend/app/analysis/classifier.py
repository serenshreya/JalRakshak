from dataclasses import dataclass
from datetime import datetime, timezone
import math
from typing import Sequence
from sqlalchemy.orm import Session


def _utc(dt: datetime) -> datetime:
    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt

from app.models import CalibrationBaseline, Reading

UNCALIBRATED_DEFAULTS: dict[str, tuple[float, str]] = {
    "clear_head_diff_max_cm": (3.0, "cm"),
    "clear_recovery_max_s": (6.5, "s"),
    "high_inflow_upstream_min_cm": (7.5, "cm"),
    "high_inflow_discharge_min_lpm": (1.5, "L/min"),
    "backwater_downstream_min_cm": (8.0, "cm"),
    "safe_pulse_clearance_cm": (10.5, "cm"),
    "overflow_crest_cm": (13.5, "cm"),
    "tank_area_cm2": (400.0, "cm2"),
    "pump_calibrated_lpm": (1.0, "L/min"),
}


@dataclass
class RuleOutcome:
    rule: str
    observed: str
    threshold: str
    passed: bool


@dataclass
class AnalysisResult:
    result: str
    headline: str
    overflow_risk: str
    discharge_lpm: float
    time_to_overflow_min: float | None
    time_to_overflow_note: str
    confidence_note: str
    rules_fired: list[RuleOutcome]


def load_device_thresholds(db: Session, device_id: str) -> dict[str, float]:
    thresholds = {k: v[0] for k, v in UNCALIBRATED_DEFAULTS.items()}
    rows = (
        db.query(CalibrationBaseline)
        .filter(CalibrationBaseline.device_id == device_id)
        .all()
    )
    for row in rows:
        if row.parameter in thresholds:
            thresholds[row.parameter] = float(row.value)
    return thresholds


def ensure_default_baselines(db: Session, device_id: str) -> None:
    existing = {
        r.parameter
        for r in db.query(CalibrationBaseline)
        .filter(CalibrationBaseline.device_id == device_id)
        .all()
    }
    created = False
    for param, (val, unit) in UNCALIBRATED_DEFAULTS.items():
        if param not in existing:
            db.add(
                CalibrationBaseline(
                    device_id=device_id,
                    parameter=param,
                    value=val,
                    unit=unit,
                    source_experiment="UNCALIBRATED_DEFAULT",
                )
            )
            created = True
    if created:
        db.commit()


def detect_sensor_fault(
    current: Reading,
    recent_readings: Sequence[Reading],
) -> str | None:
    for name, val in (
        ("upstream_cm", current.upstream_cm),
        ("downstream_cm", current.downstream_cm),
        ("tank_cm", current.tank_cm),
    ):
        if math.isnan(val) or math.isinf(val) or val < 0.0 or val > 50.0:
            return f"{name} out of valid range (0-50 cm): {val}"

    if recent_readings:
        prev = recent_readings[0]
        dt = max(0.5, abs((_utc(current.ts_utc) - _utc(prev.ts_utc)).total_seconds()))
        if dt <= 5.0 and abs(current.upstream_cm - prev.upstream_cm) / dt > 6.0:
            return "Impossible instantaneous jump on upstream_cm (> 6 cm/s)"

        if len(recent_readings) >= 7:
            window = [current.upstream_cm] + [r.upstream_cm for r in recent_readings[:7]]
            if len({round(x, 2) for x in window}) == 1 and window[0] > 0.5:
                return "Stuck ultrasonic sensor reading (8 identical consecutive samples)"

    return None


def estimate_tank_discharge_lpm(
    readings_newest_first: Sequence[Reading],
    *,
    tank_area_cm2: float,
    pump_lpm: float,
) -> float:
    """
    Section 1.4(ii): Q_out = A_tank * (dh/dt) + Q_pump using rolling linear slope
    to damp 1 Hz HC-SR04 jitter, rounded to 1 decimal place.
    """
    if len(readings_newest_first) < 2:
        return round(pump_lpm if readings_newest_first and readings_newest_first[0].pump_state else 0.0, 1)

    pts = list(reversed(readings_newest_first[:10]))
    t0 = _utc(pts[0].ts_utc)
    xs = [(_utc(p.ts_utc) - t0).total_seconds() for p in pts]
    ys = [p.tank_cm for p in pts]
    n = len(xs)
    mean_x = sum(xs) / n
    mean_y = sum(ys) / n
    denom = sum((x - mean_x) ** 2 for x in xs)
    dh_dt_cm_s = sum((x - mean_x) * (y - mean_y) for x, y in zip(xs, ys)) / denom if denom > 1e-6 else 0.0

    q_pump = pump_lpm if pts[-1].pump_state else 0.0
    q_out_lpm = ((tank_area_cm2 * dh_dt_cm_s) * 60.0 / 1000.0) + q_pump
    return round(max(0.0, q_out_lpm), 1)


def estimate_time_to_overflow_min(
    readings_newest_first: Sequence[Reading],
    *,
    overflow_crest_cm: float,
) -> tuple[float | None, str]:
    if len(readings_newest_first) < 3:
        return None, "Needs >= 3 samples for rate-of-rise extrapolation."
    pts = list(reversed(readings_newest_first[:10]))
    t0 = _utc(pts[0].ts_utc)
    xs = [(_utc(p.ts_utc) - t0).total_seconds() for p in pts]
    ys = [p.upstream_cm for p in pts]
    n = len(xs)
    mean_x = sum(xs) / n
    mean_y = sum(ys) / n
    denom = sum((x - mean_x) ** 2 for x in xs)
    slope_cm_s = sum((x - mean_x) * (y - mean_y) for x, y in zip(xs, ys)) / denom if denom > 1e-6 else 0.0

    if slope_cm_s <= 0.01:
        return None, "Upstream level is steady or falling; no immediate overflow trajectory."
    remaining_cm = max(0.0, overflow_crest_cm - ys[-1])
    minutes = round((remaining_cm / slope_cm_s) / 60.0, 1)
    return minutes, "Linear rate-of-rise extrapolation; assumes constant inflow (uncalibrated)."


def classify_reading(
    db: Session,
    device_id: str,
    current: Reading,
    recent_readings: Sequence[Reading],
    *,
    recovery_time_s: float | None = None,
) -> AnalysisResult:
    th = load_device_thresholds(db, device_id)
    discharge_lpm = estimate_tank_discharge_lpm(
        [current, *recent_readings],
        tank_area_cm2=th["tank_area_cm2"],
        pump_lpm=th["pump_calibrated_lpm"],
    )
    tto_min, tto_note = estimate_time_to_overflow_min(
        [current, *recent_readings],
        overflow_crest_cm=th["overflow_crest_cm"],
    )

    fault = detect_sensor_fault(current, recent_readings)
    if fault:
        return AnalysisResult(
            result="SENSOR_FAULT",
            headline="SENSOR FAULT — CHECK ULTRASONIC WIRING",
            overflow_risk="MEDIUM",
            discharge_lpm=discharge_lpm,
            time_to_overflow_min=None,
            time_to_overflow_note="Disabled during SENSOR_FAULT.",
            confidence_note=fault,
            rules_fired=[
                RuleOutcome("Sensor sanity check", fault, "0-50 cm, non-stuck", False)
            ],
        )

    head_diff = round(current.upstream_cm - current.downstream_cm, 1)
    safety_ok = current.upstream_cm <= th["safe_pulse_clearance_cm"]

    risk = "LOW"
    if current.upstream_cm >= th["safe_pulse_clearance_cm"] or current.road_wet:
        risk = "HIGH"
    elif (
        current.upstream_cm >= th["high_inflow_upstream_min_cm"]
        or current.downstream_cm >= th["backwater_downstream_min_cm"]
    ):
        risk = "MEDIUM"

    rules = [
        RuleOutcome(
            "Safe AHDM pulse clearance",
            f"{current.upstream_cm:.1f} cm",
            f"<= {th['safe_pulse_clearance_cm']:.1f} cm",
            safety_ok,
        ),
        RuleOutcome(
            "Roadside ponding probe",
            "WET" if current.road_wet else "DRY",
            "DRY for clear grate",
            not current.road_wet,
        ),
        RuleOutcome(
            "Head differential (Δh)",
            f"{head_diff:.1f} cm",
            f"<= {th['clear_head_diff_max_cm']:.1f} cm",
            head_diff <= th["clear_head_diff_max_cm"],
        ),
        RuleOutcome(
            "Downstream backwater threshold",
            f"{current.downstream_cm:.1f} cm",
            f"< {th['backwater_downstream_min_cm']:.1f} cm",
            current.downstream_cm < th["backwater_downstream_min_cm"],
        ),
        RuleOutcome(
            "AHDM pulse recovery time",
            f"{recovery_time_s:.1f} s" if recovery_time_s is not None else "Not pulsed",
            f"<= {th['clear_recovery_max_s']:.1f} s",
            recovery_time_s is None or recovery_time_s <= th["clear_recovery_max_s"],
        ),
    ]

    if not safety_ok and head_diff > th["clear_head_diff_max_cm"]:
        return AnalysisResult(
            result="SUSPECTED_BLOCKAGE",
            headline="HIGH OVERFLOW RISK — PULSE SKIPPED (INSPECT)",
            overflow_risk="HIGH",
            discharge_lpm=discharge_lpm,
            time_to_overflow_min=tto_min,
            time_to_overflow_note=tto_note,
            confidence_note="Uncalibrated default thresholds; pulse skipped by safety gate.",
            rules_fired=rules,
        )

    if current.road_wet and current.upstream_cm < 4.5:
        return AnalysisResult(
            result="SUSPECTED_BLOCKAGE",
            headline="INLET / GRATE BLOCKAGE SUSPECTED",
            overflow_risk="HIGH",
            discharge_lpm=discharge_lpm,
            time_to_overflow_min=tto_min,
            time_to_overflow_note=tto_note,
            confidence_note="Roadside probe wet while upstream chamber remains low (uncalibrated default).",
            rules_fired=rules,
        )

    if (
        current.downstream_cm >= th["backwater_downstream_min_cm"]
        and head_diff <= th["clear_head_diff_max_cm"]
    ):
        return AnalysisResult(
            result="BACKWATER",
            headline="DOWNSTREAM BACKWATER DETECTED",
            overflow_risk=risk,
            discharge_lpm=discharge_lpm,
            time_to_overflow_min=tto_min,
            time_to_overflow_note=tto_note,
            confidence_note="High downstream tailwater suppressing head gradient (uncalibrated default).",
            rules_fired=rules,
        )

    if head_diff > th["clear_head_diff_max_cm"] or (
        recovery_time_s is not None and recovery_time_s > th["clear_recovery_max_s"]
    ):
        return AnalysisResult(
            result="SUSPECTED_BLOCKAGE",
            headline="UNDERGROUND BLOCKAGE SUSPECTED",
            overflow_risk=risk,
            discharge_lpm=discharge_lpm,
            time_to_overflow_min=tto_min,
            time_to_overflow_note=tto_note,
            confidence_note="Elevated head differential or slow AHDM recovery (uncalibrated default).",
            rules_fired=rules,
        )

    if (
        current.upstream_cm >= th["high_inflow_upstream_min_cm"]
        and discharge_lpm >= th["high_inflow_discharge_min_lpm"]
    ):
        return AnalysisResult(
            result="HIGH_INFLOW",
            headline="HIGH INFLOW (CLEAR DRAIN — HEAVY RAINFALL)",
            overflow_risk=risk,
            discharge_lpm=discharge_lpm,
            time_to_overflow_min=tto_min,
            time_to_overflow_note=tto_note,
            confidence_note="High depth matched by high outlet discharge (uncalibrated default).",
            rules_fired=rules,
        )

    if current.road_wet and current.upstream_cm >= 4.5:
        return AnalysisResult(
            result="INCONCLUSIVE",
            headline="INCONCLUSIVE — MANUAL INSPECTION REQUESTED",
            overflow_risk=risk,
            discharge_lpm=discharge_lpm,
            time_to_overflow_min=tto_min,
            time_to_overflow_note=tto_note,
            confidence_note="Signals disagree (road probe wet with high upstream depth).",
            rules_fired=rules,
        )

    return AnalysisResult(
        result="NORMAL",
        headline="NORMAL DRAINAGE",
        overflow_risk=risk,
        discharge_lpm=discharge_lpm,
        time_to_overflow_min=tto_min,
        time_to_overflow_note=tto_note,
        confidence_note="Within uncalibrated clear-drain baseline band.",
        rules_fired=rules,
    )
