from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.analysis.classifier import ensure_default_baselines
from app.auth.security import generate_device_api_key, hash_password
from app.collectors.service import seed_dataset_registry
from app.config import get_settings
from app.models import Alert, AlertEvent, Device, Drain, User


def seed_initial_data(db: Session) -> None:
    """
    Seeds demo drain nodes (explicitly marked is_demo=True) and uncalibrated defaults.
    Never hardcodes admin credentials; only creates an initial admin if ADMIN_EMAIL and
    ADMIN_INITIAL_PASSWORD are set via environment variables.
    """
    settings = get_settings()

    if settings.admin_email and settings.admin_initial_password:
        existing_admin = db.query(User).filter(User.email == settings.admin_email).first()
        if not existing_admin:
            db.add(
                User(
                    email=settings.admin_email,
                    password_hash=hash_password(settings.admin_initial_password),
                    role="admin",
                )
            )
            db.commit()
    seed_dataset_registry(db)

    demo_nodes = [
        ("JR-01", "Expo Benchtop Rig", "Vadodara Tech Expo Bench (Demo)", "Ajwa Road Demo Node (JR-01)", 22.3135, 73.2355),
        ("JR-014", "Ajwa Crossroads Sample", "Ajwa Crossroads, Vadodara (ILLUSTRATIVE / DEMO)", "Ajwa Crossroads (JR-014 DEMO)", 22.3156, 73.2412),
    ]
    for dev_id, dev_name, loc, drain_name, lat, lng in demo_nodes:
        dev = db.query(Device).filter(Device.id == dev_id).first()
        if not dev:
            _, key_hash = generate_device_api_key()
            dev = Device(
                id=dev_id,
                name=dev_name,
                location=loc,
                api_key_hash=key_hash,
                status="OFFLINE",
                fw_version="0.1.0-demo",
            )
            db.add(dev)
            db.flush()

        drain = db.query(Drain).filter(Drain.id == dev_id).first()
        if not drain:
            db.add(
                Drain(
                    id=dev_id,
                    device_id=dev_id,
                    name=drain_name,
                    lat=lat,
                    lng=lng,
                    is_demo=True,
                )
            )
        ensure_default_baselines(db, dev_id)

    db.commit()
    seed_dataset_registry(db)

    # Seed one clearly labelled SIMULATED illustrative alert if alerts table is empty
    if db.query(Alert).count() == 0:
        now = datetime.now(timezone.utc)
        demo_alert = Alert(
            drain_id="JR-014",
            diagnostic_id=None,
            priority="MEDIUM",
            status="NEW",
            condition="SUSPECTED_BLOCKAGE",
            upstream_cm=8.8,
            downstream_cm=3.9,
            discharge_lpm=0.7,
            recommended_action="ILLUSTRATIVE / DEMO alert: inspect 36 mm underground pipe for obstruction.",
            mode="SIMULATED",
            created_at=now,
            updated_at=now,
        )
        db.add(demo_alert)
        db.flush()
        db.add(
            AlertEvent(
                alert_id=demo_alert.id,
                user_id=None,
                from_status="NONE",
                to_status="NEW",
                note="Seeded illustrative simulated alert for demo triage workflow.",
                ts=now,
            )
        )
        db.commit()
    seed_dataset_registry(db)
