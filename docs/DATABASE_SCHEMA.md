# Database Schema — JalRakshak

SQLite is used for the Expo MVP (`jalrakshak.db`); all column types and SQLAlchemy models are written without SQLite-only lock-in so PostgreSQL (`DATABASE_URL=postgresql+psycopg://...`) works with the same Alembic migrations.

## Tables

| Table                   | Purpose                                    | Key Security / Provenance Notes                                                                 |
| :---------------------- | :----------------------------------------- | :---------------------------------------------------------------------------------------------- |
| `users`                 | Authenticated operators, admins, viewers   | Passwords hashed with `argon2id`; public visitors require no login                              |
| `sessions`              | Server-side revocable auth sessions        | Stores SHA-256 `token_hash` only; rotated on login; idle & absolute expiry                      |
| `devices`               | Registered ESP32 sensor nodes              | `api_key_hash` (SHA-256); raw device key shown once at creation/rotation                        |
| `drains`                | Physical/demo drain locations              | `is_demo=true` separates illustrative map nodes from field hardware                             |
| `readings`              | Raw sensor telemetry frames                | Stores `mode` (`LIVE`/`SIMULATED`/`REPLAY`), `seq_no` for replay check; never mixes open data   |
| `diagnostics`           | Hydraulic classifier & AHDM pulse outcomes | Stores `recovery_time_s`, `discharge_lpm`, `result`, `confidence_note`, `mode`                  |
| `alerts`                | Active & historical maintenance alerts     | Links `drain_id` and `diagnostic_id` with priority (`LOW`/`MEDIUM`/`HIGH`) and lifecycle status |
| `alert_events`          | Immutable transition log                   | Every `NEW -> ACKNOWLEDGED -> DISPATCHED -> RESOLVED/FALSE_ALARM` logs user, note, timestamp    |
| `calibration_baselines` | Dynamic hydraulic thresholds per device    | Seeded with `UNCALIBRATED_DEFAULT` until replaced by real `E01–E08` values                      |
| `experiments`           | Validation runs (`E01–E08`)                | Stores `measured_values` JSON, `passive_result`, `active_result`, `ground_truth`                |
| `datasets`              | Legal open-data registry                   | Stores `source_url`, `licence`, `attribution`, `status` (`enabled`/`disabled`/`stale`)          |
| `dataset_records`       | Cached open-data snapshots                 | Stores `payload`, `content_hash`, `retrieved_at`                                                |
| `audit_log`             | Security & admin audit trail               | Stores `action`, `target`, `ts`, and salted/hashed IP (`ip_hash`)                               |
| `feedback`              | Public feedback submissions                | Minimal fields (`message`, `contact_optional`, `created_at`)                                    |

See `docs/ARCHITECTURE.md` Section H for the full Entity-Relationship Mermaid diagram.
