# Security Architecture, Threat Model & Test Log

> **Honest posture**: No connected hardware/web system is "unhackable" or "100% secure". This document records implemented controls, mapped threats, real test results, and accepted residual risks.

---

## 1. STRIDE Threat Model (Per Tier)

| Tier                    | Spoofing                                    | Tampering                                  | Repudiation                                 | Information Disclosure                                             | Denial of Service                                | Elevation of Privilege                                          |
| :---------------------- | :------------------------------------------ | :----------------------------------------- | :------------------------------------------ | :----------------------------------------------------------------- | :----------------------------------------------- | :-------------------------------------------------------------- |
| **Device (ESP32)**      | Stolen device key could spoof node readings | Physical probe tampering                   | Monotonic `seq_no` + UTC timestamps         | `secrets.h` gitignored; never in frontend                          | 15 s hardware watchdog; local safety gate        | Remote commands cannot bypass local `<=10.5 cm` clearance check |
| **Transport**           | Expo LAN HTTP lacks TLS (scoped risk)       | Online mode enforces HTTPS + HSTS          | Device auth logged on failure               | No secrets in URL query params                                     | TCP timeouts + 60-frame offline buffer           | Separate `/ws/live` (read) vs `/ws/device/{id}` (keyed)         |
| **Backend API**         | Argon2id + rotated `HttpOnly` sessions      | Pydantic strict schema + bounds            | HMAC-hashed `ip_hash` in `audit_log`        | Generic login errors (`Invalid email or password`)                 | Sliding-window rate limiting per IP & device key | `require_roles(...)` RBAC on every operator/admin route         |
| **Database**            | Parameterized SQLAlchemy ORM                | Immutable `alert_events` transitions       | Timestamped `alert_events` & `audit_log`    | SHA-256 hashed passwords (`argon2id`), session & device key hashes | Pagination caps (`limit <= 200/500`)             | No default/hardcoded admin credentials                          |
| **Browser UI**          | Session cookie `HttpOnly` + `SameSite=Lax`  | React JSX escaping + strict CSP            | Mode banner separates `LIVE` vs `SIMULATED` | Zero secrets in Vite bundle                                        | Graceful `STALE` / offline fallback              | Admin/operator UI controls verified server-side                 |
| **Open-Data Collector** | Hard-coded HTTPS domain allow-list          | SHA-256 `content_hash` + schema validation | Logged retrieval timestamps                 | No personal data collected; link-only for restricted feeds         | 10 s timeout, 2 MB response cap, TTL cache       | Unreviewed/disallowed sources auto-disabled                     |

---

## 2. OWASP Top 10 (2021) & API Security Top 10 (2023) Mapping

- **A01 / API1 Broken Access Control & BOLA**: Server-side `require_roles("operator", "admin")` / `require_roles("admin")` enforced on all state-changing endpoints (`PATCH /api/alerts/{id}`, `/api/admin/*`, `/api/devices/{id}/commands/test`).
- **A02 Cryptographic Failures**: Passwords hashed with `argon2id`; sessions & device API keys hashed with SHA-256 (`hmac.compare_digest` verification).
- **A03 Injection**: SQLAlchemy parameterized queries; React automatic escaping; CSV export neutralizes leading `=`, `+`, `-`, `@` spreadsheet formulas.
- **A07 Identification & Authentication**: Session token generated via `secrets.token_urlsafe(32)`, `HttpOnly`, `SameSite=Lax`, idle & absolute expiry, server-side revocation on logout, login rate limit (`10/min/IP`).
- **A10 / API7 SSRF**: Open-data collector validates URLs against `ALLOWED_DOMAINS` over `https` only; rejects loopback/metadata/private IPs.

---

## 3. OWASP ASVS Level 1 Summary Status

- **V2 Authentication**: **PASS** (Argon2id, >= 8/12 char policy, generic login error, rate limiting, no hardcoded admin).
- **V3 Session Management**: **PASS** (`HttpOnly`, `SameSite=Lax`, `Secure` in online prod, idle timeout, server-side logout invalidation).
- **V4 Access Control**: **PASS** (deny-by-default role dependencies; tested `401` and `403` responses).
- **V5 Validation & Encoding**: **PASS** (Pydantic field bounds, CSV formula escaping, React escaping).
- **V14 Configuration & Headers**: **PASS** (`nosniff`, `X-Frame-Options: DENY`, strict `CSP`, CORS allow-list).

---

## 4. Automated & Manual Security Test Log

- `backend/tests/test_api_and_security.py`: verified security headers, `401`/`403` RBAC enforcement, `429` login rate limiting, invalid device key rejection (`401`), stale timestamp rejection (`422`), duplicate `seq_no` replay rejection (`409`), and CSV formula neutralization (`=malicious_formula_test`).
- `backend/tests/test_collectors.py`: verified SSRF rejection for `169.254.169.254`, `localhost`, and HTTP URLs.
- Static & supply-chain scans: `bandit -r app -ll` (0 issues), `pip-audit` (0 vulnerabilities), `npm audit --omit=dev` (0 production vulnerabilities), `eslint-plugin-security`, and GitHub Actions `gitleaks` (passed).

---

## 5. Accepted / Remaining Residual Risks

1. **Expo LAN HTTP mode**: Running `EXPO_MODE=true` on a local hotspot uses HTTP for ESP32 compatibility; mitigate by keeping Expo LAN strictly offline/isolated and never setting `EXPO_MODE=true` online.
2. **Physical node compromise**: An attacker with physical access to an ESP32 could extract flash keys and forge telemetry for that single `device_id`. Mitigated by per-device keys, key rotation (`POST /api/admin/devices/{id}/rotate-key`), anomaly detection (`SENSOR_FAULT`), and local safety gates.
3. **In-memory rate limiter**: `SlidingWindowRateLimiter` resets on single-process restart; multi-worker online deployments should back rate limiting with Redis or reverse-proxy limits.
