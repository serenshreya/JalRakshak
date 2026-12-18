from datetime import datetime, timedelta, timezone
from pathlib import Path
import sqlite3
import tempfile
from fastapi.testclient import TestClient
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.auth.security import hash_password
from app.cli import backup_sqlite, restore_sqlite
from app.database import Base, get_db
from app.main import create_app
from app.middleware.security import rate_limiter
from app.models import User
from app.services.seed import seed_initial_data


@pytest.fixture()
def client():
    rate_limiter.reset()
    tmp = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
    tmp.close()
    db_url = f"sqlite:///{tmp.name}"
    eng = create_engine(db_url, connect_args={"check_same_thread": False})
    TestingSession = sessionmaker(bind=eng, autoflush=False, autocommit=False, expire_on_commit=False)
    Base.metadata.create_all(bind=eng)

    with TestingSession() as db:
        seed_initial_data(db)
        db.add(User(email="admin@test.local", password_hash=hash_password("admin-pass-12345"), role="admin"))
        db.add(User(email="op@test.local", password_hash=hash_password("operator-pass-123"), role="operator"))
        db.add(User(email="viewer@test.local", password_hash=hash_password("viewer-pass-1234"), role="viewer"))
        db.commit()

    app = create_app()

    def override_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_db
    with TestClient(app) as c:
        yield c, tmp.name

    eng.dispose()
    Path(tmp.name).unlink(missing_ok=True)


def test_health_and_security_headers(client):
    c, _ = client
    res = c.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"
    assert res.headers["x-content-type-options"] == "nosniff"
    assert res.headers["x-frame-options"] == "DENY"
    assert "default-src 'self'" in res.headers["content-security-policy"]


def test_rbac_and_device_ingest_replay_protection(client):
    c, _ = client

    # Unauthenticated device creation blocked
    assert c.post("/api/admin/devices", json={"id": "JR-99", "name": "N", "location": "L"}).status_code == 401

    # Viewer cannot create devices or transition alerts
    assert c.post("/api/auth/login", json={"email": "viewer@test.local", "password": "viewer-pass-1234"}).status_code == 200
    assert c.post("/api/admin/devices", json={"id": "JR-99", "name": "N", "location": "L"}).status_code == 403

    # Admin login + register device (key returned once)
    assert c.post("/api/auth/login", json={"email": "admin@test.local", "password": "admin-pass-12345"}).status_code == 200
    dev_res = c.post(
        "/api/admin/devices",
        json={"id": "JR-BENCH", "name": "Bench Rig", "location": "Lab", "is_demo": True},
    )
    assert dev_res.status_code == 201
    api_key = dev_res.json()["api_key_once"]
    assert api_key.startswith("jr_dev_")

    now = datetime.now(timezone.utc)
    # Invalid key rejected
    assert (
        c.post(
            "/api/ingest",
            headers={"X-Device-Key": "wrong-key"},
            json={
                "device_id": "JR-BENCH",
                "ts_utc": now.isoformat(),
                "upstream_cm": 2.0,
                "downstream_cm": 1.8,
                "tank_cm": 4.0,
            },
        ).status_code
        == 401
    )

    # Stale timestamp > 300s rejected
    stale = now - timedelta(seconds=360)
    assert (
        c.post(
            "/api/ingest",
            headers={"X-Device-Key": api_key},
            json={
                "device_id": "JR-BENCH",
                "ts_utc": stale.isoformat(),
                "upstream_cm": 2.0,
                "downstream_cm": 1.8,
                "tank_cm": 4.0,
                "seq_no": 1,
            },
        ).status_code
        == 422
    )

    # Valid blockage telemetry creates alert & detects duplicate seq_no replay
    ok = c.post(
        "/api/ingest",
        headers={"X-Device-Key": api_key},
        json={
            "device_id": "JR-BENCH",
            "ts_utc": now.isoformat(),
            "upstream_cm": 9.2,
            "downstream_cm": 3.5,
            "tank_cm": 5.0,
            "pump_state": True,
            "recovery_time_s": 14.0,
            "seq_no": 10,
        },
    )
    assert ok.status_code == 200
    assert ok.json()["result"] == "SUSPECTED_BLOCKAGE"

    dup = c.post(
        "/api/ingest",
        headers={"X-Device-Key": api_key},
        json={
            "device_id": "JR-BENCH",
            "ts_utc": now.isoformat(),
            "upstream_cm": 9.2,
            "downstream_cm": 3.5,
            "tank_cm": 5.0,
            "seq_no": 10,
        },
    )
    assert dup.status_code == 409

    # Stuck sensor check (8 identical consecutive readings -> SENSOR_FAULT)
    for seq in range(11, 19):
        res_s = c.post(
            "/api/ingest",
            headers={"X-Device-Key": api_key},
            json={
                "device_id": "JR-BENCH",
                "ts_utc": (now + timedelta(seconds=seq)).isoformat(),
                "upstream_cm": 4.2,
                "downstream_cm": 3.5,
                "tank_cm": 5.0,
                "seq_no": seq,
            },
        )
        assert res_s.status_code == 200
    assert res_s.json()["result"] == "SENSOR_FAULT"


def test_alert_lifecycle_and_csv_export(client):
    c, _ = client
    assert c.post("/api/auth/login", json={"email": "op@test.local", "password": "operator-pass-123"}).status_code == 200

    alerts = c.get("/api/alerts").json()
    assert len(alerts) >= 1
    aid = alerts[0]["id"]

    # Transition NEW -> ACKNOWLEDGED -> DISPATCHED -> RESOLVED
    for step in ("ACKNOWLEDGED", "DISPATCHED", "RESOLVED"):
        tr = c.patch(f"/api/alerts/{aid}", json={"to_status": step, "note": "=malicious_formula_test"})
        assert tr.status_code == 200
        assert tr.json()["status"] == step

    # Cannot transition out of terminal RESOLVED state
    assert c.patch(f"/api/alerts/{aid}", json={"to_status": "ACKNOWLEDGED"}).status_code == 400

    # CSV export succeeds and includes header
    csv_res = c.get("/api/alerts/export.csv")
    assert csv_res.status_code == 200
    assert "drain_id,priority,status" in csv_res.text


def test_login_rate_limit(client):
    c, _ = client
    for i in range(10):
        res = c.post("/api/auth/login", json={"email": "admin@test.local", "password": "wrong-password-xx"})
        assert res.status_code == 401
        assert res.json()["detail"] == "Invalid email or password"
    blocked = c.post("/api/auth/login", json={"email": "admin@test.local", "password": "wrong-password-xx"})
    assert blocked.status_code == 429


def test_sqlite_backup_and_restore(client):
    _, db_path = client
    with tempfile.TemporaryDirectory() as tmpdir:
        backup_path = backup_sqlite(db_path, tmpdir)
        assert backup_path.exists()
        restore_target = str(Path(tmpdir) / "restored.db")
        restore_sqlite(str(backup_path), restore_target)
        conn = sqlite3.connect(restore_target)
        try:
            count = conn.execute("SELECT COUNT(*) FROM drains").fetchone()[0]
            assert count >= 2
        finally:
            conn.close()


def test_deployment_env_aliases_and_postgres_url_normalization(monkeypatch):
    from app.config import Settings

    monkeypatch.setenv("SECRET_KEY", "prod-secret-key-example-value")
    monkeypatch.setenv("CORS_ORIGINS", "https://jalrakshak.vercel.app,https://example.com")
    monkeypatch.setenv("DATABASE_URL", "postgres://user:pass@host:5432/dbname")
    monkeypatch.setenv("CONTACT_EMAIL", "ops@example.com")
    monkeypatch.setenv("OPENALEX_API_KEY", "oa-key-123")

    cfg = Settings()
    assert cfg.session_secret == "prod-secret-key-example-value"
    assert cfg.cors_origins_list == ["https://jalrakshak.vercel.app", "https://example.com"]
    assert cfg.normalized_database_url == "postgresql+psycopg://user:pass@host:5432/dbname"
    assert cfg.contact_email == "ops@example.com"
    assert cfg.openalex_api_key == "oa-key-123"
