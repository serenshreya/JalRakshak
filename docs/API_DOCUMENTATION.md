# API Documentation — JalRakshak Backend

Base URL (local): `http://localhost:8000` (Expo Mode) or HTTPS origin in Online Mode.

## Error Envelope

All validation, auth, and rate-limit errors return a consistent safe JSON structure without stack traces:

```json
{
  "detail": "Human-readable error explanation"
}
```

## Endpoints

| Method & Path                             | Auth               | Rate Limit  | Summary                                                                                                    |
| :---------------------------------------- | :----------------- | :---------- | :--------------------------------------------------------------------------------------------------------- |
| `GET /api/health`                         | Public             | 120/min/IP  | Service status, DB connectivity, uptime, active device count                                               |
| `POST /api/auth/login`                    | Public             | 10/min/IP   | Email + password login; sets `HttpOnly` `SameSite=Lax` session cookie                                      |
| `POST /api/auth/logout`                   | Session            | 30/min/IP   | Revokes server-side session token and clears cookie                                                        |
| `GET /api/auth/me`                        | Session            | 60/min/IP   | Returns current user `{id, email, role}`                                                                   |
| `POST /api/ingest`                        | `X-Device-Key`     | 120/min/key | Validates ESP32 reading frame, rejects stale (>300 s) or duplicate `seq_no`, classifies & broadcasts       |
| `GET /api/readings`                       | Public             | 120/min/IP  | Query recent readings (`device_id`, `mode`, `limit <= 500`)                                                |
| `GET /api/drains`                         | Public             | 120/min/IP  | List monitored/demo drains (`is_demo` flag always included)                                                |
| `GET /api/diagnostics`                    | Public             | 120/min/IP  | Query diagnostic history (`device_id`, `mode`, `limit <= 200`)                                             |
| `POST /api/devices/{id}/commands/test`    | `operator`/`admin` | 15/min/user | Queues AHDM pulse command for device (ESP32 still enforces local safety gate)                              |
| `GET /api/alerts`                         | Public             | 120/min/IP  | Filterable alerts (`status`, `priority`, `drain_id`, `mode`, `search`, `limit <= 200`)                     |
| `PATCH /api/alerts/{id}`                  | `operator`/`admin` | 60/min/user | Transition alert status with required audit note (`ACKNOWLEDGED`, `DISPATCHED`, `RESOLVED`, `FALSE_ALARM`) |
| `GET /api/alerts/export.csv`              | Public             | 30/min/IP   | RFC-4180 CSV export with formula-injection neutralization                                                  |
| `GET /api/datasets`                       | Public             | 60/min/IP   | Open-data registry + latest cached metadata & provenance                                                   |
| `GET /api/experiments`                    | Public             | 60/min/IP   | List recorded E01–E08 experiment runs                                                                      |
| `POST /api/experiments`                   | `operator`/`admin` | 30/min/user | Record a physical experiment run (E01–E08)                                                                 |
| `GET /api/admin/calibration`              | `admin`            | 60/min/user | Read per-device calibration thresholds                                                                     |
| `PUT /api/admin/calibration`              | `admin`            | 30/min/user | Update calibration threshold with source experiment & audit entry                                          |
| `POST /api/admin/devices`                 | `admin`            | 20/min/user | Register device & return raw API key **once**                                                              |
| `POST /api/admin/devices/{id}/rotate-key` | `admin`            | 10/min/user | Rotate device API key (returns new raw key **once**)                                                       |
| `GET /api/admin/audit`                    | `admin`            | 60/min/user | Paginated security & calibration audit log                                                                 |
| `POST /api/feedback`                      | Public             | 10/min/IP   | Submit optional feedback message                                                                           |
| `WS /ws/live`                             | Public             | —           | Real-time telemetry, diagnosis, and alert stream                                                           |
| `WS /ws/device/{id}`                      | `X-Device-Key`     | —           | Authenticated device command & heartbeat channel                                                           |
