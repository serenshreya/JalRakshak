import argparse
import os
from pathlib import Path
import shutil
import sqlite3
from datetime import datetime, timezone

from app.analysis.classifier import ensure_default_baselines
from app.auth.security import generate_device_api_key, hash_password
from app.database import Base, SessionLocal, engine
from app.models import Device, Drain, User


def create_user(email: str, password: str, role: str) -> None:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        existing = db.query(User).filter(User.email == email).first()
        if existing:
            print(f"User {email} already exists (role={existing.role}).")
            return
        db.add(User(email=email, password_hash=hash_password(password), role=role))
        db.commit()
        print(f"Created {role} user: {email}")


def create_device(device_id: str, name: str, location: str, is_demo: bool) -> None:
    Base.metadata.create_all(bind=engine)
    raw_key, key_hash = generate_device_api_key()
    with SessionLocal() as db:
        if db.query(Device).filter(Device.id == device_id).first():
            print(f"Device {device_id} already exists.")
            return
        db.add(
            Device(
                id=device_id,
                name=name,
                location=location,
                api_key_hash=key_hash,
                status="OFFLINE",
                fw_version="0.1.0",
            )
        )
        db.add(
            Drain(
                id=device_id,
                device_id=device_id,
                name=name,
                lat=22.3072,
                lng=73.1812,
                is_demo=is_demo,
            )
        )
        ensure_default_baselines(db, device_id)
        db.commit()
    print(f"Device {device_id} created. Store this API key securely (shown once): {raw_key}")


def backup_sqlite(db_path: str, out_dir: str) -> Path:
    src = Path(db_path)
    if not src.exists():
        raise FileNotFoundError(f"SQLite file not found: {src}")
    dest_dir = Path(out_dir)
    dest_dir.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    dest = dest_dir / f"jalrakshak-{stamp}.db"
    s_conn = sqlite3.connect(src)
    d_conn = sqlite3.connect(dest)
    try:
        s_conn.backup(d_conn)
    finally:
        d_conn.close()
        s_conn.close()
    print(f"Backup written to {dest}")
    return dest


def restore_sqlite(backup_file: str, db_path: str) -> None:
    src = Path(backup_file)
    if not src.exists():
        raise FileNotFoundError(f"Backup file not found: {src}")
    shutil.copy2(src, Path(db_path))
    print(f"Restored {db_path} from {src}")


def main() -> None:
    parser = argparse.ArgumentParser(description="JalRakshak backend administration CLI")
    sub = parser.add_subparsers(dest="cmd", required=True)

    u_cmd = sub.add_parser("create-user", help="Create initial admin or operator from env/args")
    u_cmd.add_argument("--email", default=os.getenv("ADMIN_EMAIL", ""))
    u_cmd.add_argument("--password", default=os.getenv("ADMIN_INITIAL_PASSWORD", ""))
    u_cmd.add_argument("--role", choices=["admin", "operator", "viewer"], default="admin")

    d_cmd = sub.add_parser("create-device", help="Register ESP32 node and print one-time API key")
    d_cmd.add_argument("--id", required=True)
    d_cmd.add_argument("--name", required=True)
    d_cmd.add_argument("--location", required=True)
    d_cmd.add_argument("--demo", action="store_true")

    b_cmd = sub.add_parser("backup-db", help="Hot-backup SQLite DB using sqlite3 backup API")
    b_cmd.add_argument("--db", default="jalrakshak.db")
    b_cmd.add_argument("--out", default="backups")

    r_cmd = sub.add_parser("restore-db", help="Restore SQLite DB from backup file")
    r_cmd.add_argument("--backup", required=True)
    r_cmd.add_argument("--db", default="jalrakshak.db")

    args = parser.parse_args()
    if args.cmd == "create-user":
        if not args.email or len(args.password) < 12:
            raise SystemExit("Provide --email (or ADMIN_EMAIL) and a password >= 12 chars.")
        create_user(args.email, args.password, args.role)
    elif args.cmd == "create-device":
        create_device(args.id, args.name, args.location, args.demo)
    elif args.cmd == "backup-db":
        backup_sqlite(args.db, args.out)
    elif args.cmd == "restore-db":
        restore_sqlite(args.backup, args.db)


if __name__ == "__main__":
    main()
