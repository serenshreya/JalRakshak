import httpx
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.collectors.service import (
    collect_dataset,
    is_allowed_collector_url,
    seed_dataset_registry,
)
from app.database import Base
from app.models import Dataset, Reading


@pytest.fixture()
def db_session():
    eng = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
    Base.metadata.create_all(bind=eng)
    Session = sessionmaker(bind=eng)
    with Session() as db:
        seed_dataset_registry(db)
        yield db
    eng.dispose()


def test_ssrf_allowlist_blocks_private_and_unapproved_hosts():
    assert is_allowed_collector_url("https://api.open-meteo.com/v1/forecast") is True
    assert is_allowed_collector_url("http://api.open-meteo.com/v1/forecast") is False
    assert is_allowed_collector_url("https://169.254.169.254/latest/meta-data/") is False
    assert is_allowed_collector_url("https://localhost:8000/api/health") is False
    assert is_allowed_collector_url("https://evil.example.com/scrape") is False


def test_disallowed_and_unreviewed_sources_auto_stay_disabled(db_session):
    imd = collect_dataset(db_session, "imd_public_bulletins")
    assert imd["status"] == "disabled"
    assert imd["data"] is None

    wris = collect_dataset(db_session, "india_wris_layers")
    assert wris["status"] == "disabled"


def test_open_meteo_fixture_collect_cache_and_stale_fallback(db_session):
    fixture = {
        "hourly": {
            "time": ["2026-12-18T00:00", "2026-12-18T01:00"],
            "precipitation": [0.4, 12.6],
        }
    }
    transport_ok = httpx.MockTransport(lambda req: httpx.Response(200, json=fixture))
    res = collect_dataset(db_session, "open_meteo_vadodara", transport=transport_ok)
    assert res["status"] == "fresh"
    assert res["stale"] is False
    assert res["data"]["max_hourly_mm_24h"] == 12.6
    assert res["attribution"] == "Weather data by Open-Meteo.com"
    # Open data must NEVER enter readings table
    assert db_session.query(Reading).count() == 0

    # Second call within TTL serves cache
    cached = collect_dataset(db_session, "open_meteo_vadodara", transport=transport_ok)
    assert cached["status"] == "cached"

    # Expired TTL + failing upstream serves cached data marked STALE
    transport_fail = httpx.MockTransport(lambda req: httpx.Response(503))
    stale_res = collect_dataset(
        db_session,
        "open_meteo_vadodara",
        transport=transport_fail,
        ttl_seconds=-1,
    )
    assert stale_res["status"] == "stale"
    assert stale_res["stale"] is True
    assert stale_res["data"]["max_hourly_mm_24h"] == 12.6


def test_ssrf_guard_disables_tampered_dataset_url(db_session):
    ds = db_session.query(Dataset).filter(Dataset.name == "open_meteo_vadodara").first()
    ds.source_url = "http://127.0.0.1:9000/internal"
    db_session.commit()
    with pytest.raises(PermissionError):
        collect_dataset(db_session, "open_meteo_vadodara")
    assert ds.status == "disabled"
