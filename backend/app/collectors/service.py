from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
import hashlib
import json
from typing import Any
import httpx
from sqlalchemy.orm import Session

from app.config import get_settings
from app.models import Dataset, DatasetRecord

ALLOWED_DOMAINS: frozenset[str] = frozenset(
    {
        "api.open-meteo.com",
        "power.larc.nasa.gov",
        "overpass-api.de",
        "api.openalex.org",
        "api.crossref.org",
        "api.data.gov.in",
    }
)

USER_AGENT = "AarogyaNiriksha-JalRakshak/0.1 (public-drainage-research; non-commercial)"
MAX_RESPONSE_BYTES = 2 * 1024 * 1024
DEFAULT_TTL_SECONDS = 3600


@dataclass(frozen=True)
class SourcePolicy:
    name: str
    url: str
    licence: str
    attribution: str
    initial_status: str  # enabled | disabled | link_only | not_reviewed


SOURCE_POLICIES: list[SourcePolicy] = [
    SourcePolicy(
        name="open_meteo_vadodara",
        url="https://api.open-meteo.com/v1/forecast?latitude=22.3072&longitude=73.1812&hourly=precipitation,rain&forecast_days=2&timezone=Asia%2FKolkata",
        licence="CC BY 4.0 (non-commercial tier)",
        attribution="Weather data by Open-Meteo.com",
        initial_status="enabled",
    ),
    SourcePolicy(
        name="osm_overpass_vadodara_drains",
        url="https://overpass-api.de/api/interpreter",
        licence="ODbL",
        attribution="(c) OpenStreetMap contributors",
        initial_status="enabled",
    ),
    SourcePolicy(
        name="nasa_power_vadodara",
        url="https://power.larc.nasa.gov/api/temporal/daily/point?parameters=PRECTOTCORR&community=RE&longitude=73.1812&latitude=22.3072&format=JSON",
        licence="NASA Open Data Policy",
        attribution="NASA POWER Project",
        initial_status="enabled",
    ),
    SourcePolicy(
        name="openalex_drainage_literature",
        url="https://api.openalex.org/works?search=stormwater+drainage+blockage+iot&per-page=5",
        licence="CC0",
        attribution="OpenAlex Scholarly Graph",
        initial_status="disabled",  # requires optional API key in env
    ),
    SourcePolicy(
        name="imd_public_bulletins",
        url="https://mausam.imd.gov.in/",
        licence="Restricted redistribution (link-only)",
        attribution="India Meteorological Department (link-only)",
        initial_status="disabled",  # do_not_scrape_or_redistribute
    ),
    SourcePolicy(
        name="india_wris_layers",
        url="https://indiawris.gov.in/",
        licence="Not reviewed (auto-disabled)",
        attribution="India-WRIS (link-only until terms reviewed)",
        initial_status="disabled",
    ),
]


def is_allowed_collector_url(url: str) -> bool:
    parsed = httpx.URL(url)
    return parsed.scheme == "https" and parsed.host in ALLOWED_DOMAINS


def seed_dataset_registry(db: Session) -> None:
    for policy in SOURCE_POLICIES:
        existing = db.query(Dataset).filter(Dataset.name == policy.name).first()
        if not existing:
            db.add(
                Dataset(
                    name=policy.name,
                    source_url=policy.url,
                    licence=policy.licence,
                    attribution=policy.attribution,
                    status=policy.initial_status,
                )
            )
    db.commit()


def normalize_open_meteo_payload(raw: dict[str, Any]) -> dict[str, Any]:
    hourly = raw.get("hourly") or {}
    times = hourly.get("time") or []
    precip = hourly.get("precipitation") or []
    pairs = [
        {"time": str(t), "precipitation_mm": float(p)}
        for t, p in zip(times[:24], precip[:24])
        if p is not None and 0.0 <= float(p) <= 500.0
    ]
    max_mm = max((x["precipitation_mm"] for x in pairs), default=0.0)
    return {
        "kind": "rainfall_forecast_context",
        "location": "Vadodara, Gujarat (22.3072, 73.1812)",
        "max_hourly_mm_24h": round(max_mm, 2),
        "samples": pairs,
    }


def compute_content_hash(payload: dict[str, Any]) -> str:
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def collect_dataset(
    db: Session,
    dataset_name: str,
    *,
    transport: httpx.BaseTransport | None = None,
    ttl_seconds: int = DEFAULT_TTL_SECONDS,
) -> dict[str, Any]:
    ds = db.query(Dataset).filter(Dataset.name == dataset_name).first()
    if not ds:
        raise ValueError(f"Unknown dataset: {dataset_name}")

    if ds.status in ("disabled", "not_reviewed", "scraping_disallowed", "link_only"):
        return {
            "name": ds.name,
            "status": ds.status,
            "reason": "Source is disabled by legal/terms policy.",
            "stale": False,
            "data": None,
        }

    if not is_allowed_collector_url(ds.source_url):
        ds.status = "disabled"
        db.commit()
        raise PermissionError(f"SSRF guard blocked non-allowlisted URL: {ds.source_url}")

    now = datetime.now(timezone.utc)
    latest = (
        db.query(DatasetRecord)
        .filter(DatasetRecord.dataset_id == ds.id)
        .order_by(DatasetRecord.retrieved_at.desc())
        .first()
    )
    if latest and latest.retrieved_at:
        ret = (
            latest.retrieved_at.replace(tzinfo=timezone.utc)
            if latest.retrieved_at.tzinfo is None
            else latest.retrieved_at
        )
        if (now - ret) < timedelta(seconds=ttl_seconds):
            return {
                "name": ds.name,
                "status": "cached",
                "stale": False,
                "retrieved_at": ret.isoformat(),
                "licence": ds.licence,
                "attribution": ds.attribution,
                "data": latest.payload,
            }

    try:
        settings = get_settings()
        ua = (
            f"{USER_AGENT} (mailto:{settings.contact_email})"
            if settings.contact_email
            else USER_AGENT
        )
        req_params: dict[str, str] = {}
        if ds.source_url.startswith("https://api.openalex.org") and settings.openalex_api_key:
            req_params["api_key"] = settings.openalex_api_key
        with httpx.Client(
            timeout=10.0,
            headers={"User-Agent": ua},
            transport=transport,
        ) as client:
            resp = client.get(ds.source_url, params=req_params or None)
            resp.raise_for_status()
            if len(resp.content) > MAX_RESPONSE_BYTES:
                raise ValueError("Response exceeds 2 MB safety cap")
            raw_json = resp.json()

        normalized = (
            normalize_open_meteo_payload(raw_json)
            if ds.name == "open_meteo_vadodara"
            else {"raw_summary": list(raw_json.keys())[:10]}
        )
        c_hash = compute_content_hash(normalized)
        rec = DatasetRecord(
            dataset_id=ds.id,
            payload=normalized,
            content_hash=c_hash,
            retrieved_at=now,
        )
        db.add(rec)
        ds.last_retrieved = now
        ds.status = "enabled"
        db.commit()
        return {
            "name": ds.name,
            "status": "fresh",
            "stale": False,
            "retrieved_at": now.isoformat(),
            "content_hash": c_hash,
            "licence": ds.licence,
            "attribution": ds.attribution,
            "data": normalized,
        }
    except Exception as exc:
        ds.status = "stale"
        db.commit()
        return {
            "name": ds.name,
            "status": "stale",
            "stale": True,
            "error": str(exc),
            "licence": ds.licence,
            "attribution": ds.attribution,
            "data": latest.payload if latest else None,
        }
