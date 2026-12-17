from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field


class IngestPayload(BaseModel):
    device_id: str = Field(min_length=2, max_length=64)
    ts_utc: datetime
    upstream_cm: float = Field(ge=-1.0, le=100.0)
    downstream_cm: float = Field(ge=-1.0, le=100.0)
    tank_cm: float = Field(ge=-1.0, le=100.0)
    road_wet: bool = False
    pump_state: bool = False
    servo_state: bool = False
    fw_version: str = Field(default="0.1.0", max_length=32)
    seq_no: int | None = Field(default=None, ge=0)
    recovery_time_s: float | None = Field(default=None, ge=0.0, le=300.0)
    mode: Literal["LIVE", "SIMULATED", "REPLAY"] = "LIVE"


class LoginRequest(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=8, max_length=256)


class AlertTransitionRequest(BaseModel):
    to_status: Literal["ACKNOWLEDGED", "DISPATCHED", "RESOLVED", "FALSE_ALARM"]
    note: str = Field(default="", max_length=500)


class DeviceCreateRequest(BaseModel):
    id: str = Field(min_length=2, max_length=64, pattern=r"^[A-Za-z0-9_-]+$")
    name: str = Field(min_length=2, max_length=128)
    location: str = Field(min_length=2, max_length=255)
    lat: float = Field(default=22.3072, ge=-90.0, le=90.0)
    lng: float = Field(default=73.1812, ge=-180.0, le=180.0)
    is_demo: bool = False


class CalibrationUpdateItem(BaseModel):
    device_id: str = Field(min_length=2, max_length=64)
    parameter: str = Field(min_length=2, max_length=64)
    value: float = Field(ge=0.0, le=10000.0)
    unit: str = Field(min_length=1, max_length=24)
    source_experiment: str = Field(min_length=2, max_length=64)


class ExperimentCreateRequest(BaseModel):
    code: Literal["E01", "E02", "E03", "E04", "E05", "E06", "E07", "E08"]
    condition: str = Field(min_length=2, max_length=64)
    run_number: int = Field(ge=1, le=100)
    measured_values: dict
    passive_result: str = Field(min_length=2, max_length=32)
    active_result: str = Field(min_length=2, max_length=32)
    ground_truth: str = Field(min_length=2, max_length=32)


class FeedbackCreateRequest(BaseModel):
    message: str = Field(min_length=4, max_length=2000)
    contact_optional: str | None = Field(default=None, max_length=128)
