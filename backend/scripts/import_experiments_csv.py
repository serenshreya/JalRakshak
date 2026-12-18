"""
Bulk CSV importer for real physical benchtop E01-E08 runs into SQLite `experiments`.
Validates every row against `ExperimentCreateRequest` and skips `EXAMPLE` rows
so placeholder data never enters the validation database or ML comparison.
"""

from __future__ import annotations

import argparse
import csv
import sys
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from sqlalchemy.orm import sessionmaker  # noqa: E402

from app.database import Base, make_engine  # noqa: E402
from app.models import Experiment  # noqa: E402
from app.schemas import ExperimentCreateRequest  # noqa: E402


def _parse_bool(raw: str) -> bool:
    norm = raw.strip().lower()
    if norm in {"true", "1", "yes", "y"}:
        return True
    if norm in {"false", "0", "no", "n"}:
        return False
    raise ValueError(f"Invalid boolean for road_wet: {raw!r} (expected true/false or 1/0)")


def _parse_optional_float(raw: str) -> float | None:
    stripped = raw.strip()
    if stripped == "" or stripped.lower() == "null":
        return None
    return float(stripped)


def import_csv(csv_path: str | Path, db_path: str | Path = "jalrakshak.db", dry_run: bool = False) -> tuple[int, int]:
    """Validate and import REAL experiment rows from CSV. Returns (imported_count, skipped_examples)."""
    src = Path(csv_path)
    if not src.exists():
        raise FileNotFoundError(f"CSV file not found: {src}")

    required_cols = {
        "row_type",
        "code",
        "condition",
        "run_number",
        "upstream_cm",
        "downstream_cm",
        "discharge_lpm",
        "recovery_time_s",
        "road_wet",
        "passive_result",
        "active_result",
        "ground_truth",
    }

    records: list[Experiment] = []
    skipped_examples = 0

    with src.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        if not reader.fieldnames or not required_cols.issubset(set(reader.fieldnames)):
            missing = sorted(required_cols - set(reader.fieldnames or []))
            raise ValueError(f"CSV missing required header columns: {', '.join(missing)}")

        for line_no, row in enumerate(reader, start=2):
            row_type = (row.get("row_type") or "").strip().upper()
            if row_type == "EXAMPLE":
                skipped_examples += 1
                continue
            if row_type != "REAL":
                raise ValueError(
                    f"Line {line_no}: row_type must be 'REAL' (or 'EXAMPLE' to skip), got {row.get('row_type')!r}"
                )

            measured_values = {
                "upstream_cm": float(row["upstream_cm"]),
                "downstream_cm": float(row["downstream_cm"]),
                "discharge_lpm": float(row["discharge_lpm"]),
                "recovery_time_s": _parse_optional_float(row["recovery_time_s"]),
                "road_wet": _parse_bool(row["road_wet"]),
            }
            payload = ExperimentCreateRequest(
                code=row["code"].strip(),  # type: ignore[arg-type]
                condition=row["condition"].strip(),
                run_number=int(row["run_number"]),
                measured_values=measured_values,
                passive_result=row["passive_result"].strip(),
                active_result=row["active_result"].strip(),
                ground_truth=row["ground_truth"].strip(),
            )
            records.append(
                Experiment(
                    code=payload.code,
                    condition=payload.condition,
                    run_number=payload.run_number,
                    measured_values=payload.measured_values,
                    passive_result=payload.passive_result,
                    active_result=payload.active_result,
                    ground_truth=payload.ground_truth,
                )
            )

    if dry_run:
        return len(records), skipped_examples

    db_url = f"sqlite:///{Path(db_path).resolve()}"
    eng = make_engine(db_url)
    Base.metadata.create_all(bind=eng)
    Session = sessionmaker(bind=eng, autoflush=False, autocommit=False)
    with Session() as db:
        if records:
            db.add_all(records)
            db.commit()
        total = db.query(Experiment).count()

    print(
        f"Imported {len(records)} REAL run(s) (skipped {skipped_examples} EXAMPLE row(s)). "
        f"Total experiments in DB: {total}."
    )
    return len(records), skipped_examples


def main() -> int:
    parser = argparse.ArgumentParser(description="Import real E01-E08 CSV runs into JalRakshak SQLite DB")
    parser.add_argument("csv_file", help="Path to filled experiments CSV file")
    parser.add_argument("--db", default="jalrakshak.db", help="Target SQLite DB file (default: jalrakshak.db)")
    parser.add_argument("--dry-run", action="store_true", help="Validate CSV without writing to DB")
    args = parser.parse_args()

    imported, skipped = import_csv(args.csv_file, db_path=args.db, dry_run=args.dry_run)
    if args.dry_run:
        print(f"Dry run OK: {imported} REAL row(s) valid, {skipped} EXAMPLE row(s) skipped.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
