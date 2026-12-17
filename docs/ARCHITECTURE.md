# System Architecture — JalRakshak (Aarogya Niriksha)

This document defines the 5-tier architecture, data flows, state machines, OSI mapping, database entities, and expo physical layout for JalRakshak.

---

## A. System Architecture (5 Tiers)

```mermaid
flowchart LR
  subgraph T1["Tier 1: Field / Edge (ESP32)"]
    S1["3x HC-SR04 Sensors"]
    S2["Roadside Ponding Probe"]
    ACT["SG90 Servo (100 ml flap) + MOSFET Pump + LEDs/Buzzer"]
    MCU["ESP32: Median Filter + Local Safety Rules + Offline Ring Buffer"]
    S1 --> MCU
    S2 --> MCU
    MCU --> ACT
  end

  subgraph T2["Tier 2: Transport"]
    WIFI["Wi-Fi 802.11 (Hotspot / Router)"]
    PROTO["HTTPS POST + WebSocket (HTTP LAN in Expo Mode)"]
    WIFI --> PROTO
  end

  subgraph T3["Tier 3: Backend (FastAPI)"]
    API["REST API Routers"]
    ING["Ingestion Validator"]
    ANA["Hydraulic Classifier & Fault Detector"]
    ALR["Alert Lifecycle Engine"]
    SIM["Simulator & Replay Services"]
    COL["Legal Open-Data Collectors"]
    WSH["WebSocket Hub"]
    API --> ING --> ANA --> ALR --> WSH
    SIM --> WSH
  end

  subgraph T4["Tier 4: Data & Cache"]
    DB[("SQLite (MVP) / PostgreSQL-ready")]
    CACHE["TTL Open-Data Cache"]
  end

  subgraph T5["Tier 5: Client (React)"]
    UI["Public Pages, Simulator, Live Dashboard, Alerts, Admin"]
  end

  MCU --> WIFI
  PROTO --> API
  ING --> DB
  ALR --> DB
  COL --> CACHE --> DB
  WSH --> UI
```

---

## B. Live Data Flow Sequence

```mermaid
sequenceDiagram
  participant S as Sensors & Probe
  participant E as ESP32 Edge MCU
  participant B as FastAPI Backend
  participant D as SQLite DB
  participant W as WebSocket Hub
  participant U as Dashboard Client

  S->>E: Sequential trigger (60 ms gap, median-of-5)
  E->>E: Local safety check (clearance <= 10.5 cm?)
  E->>B: POST /api/ingest (JSON + X-Device-Key + UTC ts)
  B->>B: Validate schema, ranges, timestamp & replay nonce
  B->>D: Persist reading
  B->>B: Compute Δh, dh/dt discharge & hydraulic state
  alt State changed or risk threshold crossed
    B->>D: Create / update alert + audit entry
  end
  B->>W: Broadcast reading + diagnosis + alert
  W->>U: Push live update (or mark STALE on timeout)
```

---

## C. Diagnostic State Machine

```mermaid
stateDiagram-v2
  [*] --> IDLE_NORMAL
  IDLE_NORMAL --> WATCH: Upstream rising or Δh above band
  WATCH --> SAFETY_CHECK: Evaluate overflow clearance
  SAFETY_CHECK --> TEST_PULSE: Clearance OK (<= 10.5 cm)
  SAFETY_CHECK --> ALERT: Clearance unsafe (skip pulse, HIGH risk)
  TEST_PULSE --> MEASURE: Open servo flap (100 ml)
  MEASURE --> CLASSIFY: Record recovery time & Q_est
  CLASSIFY --> IDLE_NORMAL: NORMAL / HIGH_INFLOW
  CLASSIFY --> ALERT: SUSPECTED_BLOCKAGE / BACKWATER / INCONCLUSIVE
  ALERT --> RECOVERY: Maintenance dispatched / levels normalize
  RECOVERY --> IDLE_NORMAL: Human confirms resolution

  IDLE_NORMAL --> SENSOR_FAULT: Stuck / out-of-range / NaN
  WATCH --> SENSOR_FAULT: Bad reading frame
  SENSOR_FAULT --> IDLE_NORMAL: Valid readings restored
```

---

## D. Maintenance Alert Lifecycle

```mermaid
stateDiagram-v2
  [*] --> NEW: Threshold crossed or pulse failed
  NEW --> ACKNOWLEDGED: Operator acknowledges (audit logged)
  ACKNOWLEDGED --> DISPATCHED: Field crew assigned
  DISPATCHED --> RESOLVED: Obstruction cleared & verified
  NEW --> FALSE_ALARM: Operator marks false alarm (audit logged)
  ACKNOWLEDGED --> FALSE_ALARM: Verified non-issue
  RESOLVED --> [*]
  FALSE_ALARM --> [*]
```

---

## E. Legal Open-Data Collector Workflow

```mermaid
flowchart TD
  SCH["Scheduler / Manual Trigger"] --> REG{"Source Registry Check (Approved & Robots/ToS OK?)"}
  REG -- "No / Not Reviewed / Disallowed" --> DIS["Auto-Disable Source & Log"]
  REG -- "Yes (Domain Allow-List)" --> FET["HTTP GET with Identifying User-Agent & Rate Limit"]
  FET -- "Success" --> VAL["Validate Schema, Units & Content Hash"]
  VAL --> TTL["Store in Cache (TTL) + Record Provenance"]
  TTL --> EXP["Expose via /api/datasets with Attribution"]
  FET -- "Failure / Timeout" --> STALE["Serve Cached Copy Marked STALE & Log Error"]
```

---

## F. Primary User Journeys

```mermaid
flowchart LR
  J1["Judge / Visitor (No Login)"] --> H1["Home"] --> S1["Interactive Simulator"] --> JM["Judges Mode (Print / Script)"]
  J2["Operator (Login)"] --> DB["Live Dashboard"] --> AL["Alerts Drawer"] --> AC["Acknowledge -> Dispatch -> Resolve"]
  J3["Admin (Login)"] --> DV["Register Device (Key Shown Once)"] --> CAL["Set Calibration Baselines"] --> AUD["Audit Log & Source Health"]
  J4["Researcher"] --> EX["Run Experiments E01-E08"] --> COMP["Passive vs Active Comparison"]
```

---

## G. Deployment Architecture (Expo Mode vs. Online Mode)

```mermaid
flowchart TB
  subgraph EXPO["Expo Offline-Capable Mode (Local LAN)"]
    E_ESP["ESP32 Node"] --> E_AP["Phone Hotspot / Local Router"]
    E_AP --> E_LAP["Laptop: FastAPI + SQLite + Static Vite Build"]
    E_CACHE["Pre-cached Open-Data Fixtures"] --> E_LAP
  end

  subgraph ONLINE["Online Production Mode"]
    O_HOST["Static Frontend Host (HTTPS + Strict CSP)"]
    O_API["Dockerized FastAPI Backend (Non-root User, HTTPS)"]
    O_DB[("Managed PostgreSQL / Backed-up SQLite")]
    O_HOST --> O_API --> O_DB
  end
```

---

## H. Database Entity-Relationship Diagram

```mermaid
erDiagram
  USERS ||--o{ ALERT_EVENTS : triggers
  USERS ||--o{ CALIBRATION_BASELINES : sets
  USERS ||--o{ AUDIT_LOG : records
  DEVICES ||--o| DRAINS : monitors
  DEVICES ||--o{ READINGS : emits
  DEVICES ||--o{ DIAGNOSTICS : runs
  DEVICES ||--o{ CALIBRATION_BASELINES : uses
  DRAINS ||--o{ ALERTS : raises
  DIAGNOSTICS ||--o{ ALERTS : produces
  ALERTS ||--o{ ALERT_EVENTS : tracks
  DATASETS ||--o{ DATASET_RECORDS : stores

  USERS {
    int id PK
    string email UK
    string password_hash
    string role
    datetime created_at
  }
  DEVICES {
    string id PK
    string name
    string location
    string api_key_hash
    string status
    datetime last_seen
    string fw_version
  }
  DRAINS {
    string id PK
    string device_id FK
    string name
    float lat
    float lng
    bool is_demo
  }
  READINGS {
    int id PK
    string device_id FK
    datetime ts_utc
    float upstream_cm
    float downstream_cm
    float tank_cm
    bool road_wet
    bool pump_state
    bool servo_state
    string mode
  }
  DIAGNOSTICS {
    int id PK
    string device_id FK
    datetime started_at
    float recovery_time_s
    float discharge_lpm
    string result
    string confidence_note
    string mode
  }
  ALERTS {
    int id PK
    string drain_id FK
    int diagnostic_id FK
    string priority
    string status
    datetime created_at
    datetime updated_at
  }
  ALERT_EVENTS {
    int id PK
    int alert_id FK
    int user_id FK
    string from_status
    string to_status
    string note
    datetime ts
  }
  CALIBRATION_BASELINES {
    int id PK
    string device_id FK
    string parameter
    float value
    string unit
    string source_experiment
    int set_by FK
    datetime set_at
  }
  EXPERIMENTS {
    int id PK
    string code
    string condition
    int run_number
    json measured_values
    string passive_result
    string active_result
    string ground_truth
    datetime recorded_at
  }
  DATASETS {
    int id PK
    string name
    string source_url
    string licence
    string attribution
    string status
    datetime last_retrieved
  }
  DATASET_RECORDS {
    int id PK
    int dataset_id FK
    json payload
    datetime retrieved_at
  }
  AUDIT_LOG {
    int id PK
    int user_id FK
    string action
    string target
    datetime ts
    string ip_hash
  }
  FEEDBACK {
    int id PK
    string message
    string contact_optional
    datetime created_at
  }
```

---

## I. Physical Expo Table Layout (150 × 75 cm)

```mermaid
flowchart LR
  subgraph TABLE["Exhibition Table (150 x 75 cm) — Header: JALRAKSHAK - Detect before disaster"]
    subgraph LEFT["Left Zone: Working City Rig (90 x 45 cm)"]
      ROAD["Road Strip (70 x 20 cm) + Roadside Grate + Ponding Probe"]
      UP["Upstream Chamber (10 x 10 x 15 cm) + Servo 100 ml Flap"]
      PIPE["Transparent Pipe (36 mm ID, 55 cm) + Removable Debris"]
      DOWN["Downstream Chamber (10 x 10 x 15 cm)"]
      TANK["Collection Tank (3-5 L) + Recirculation Pump"]
      ROAD --> UP --> PIPE --> DOWN --> TANK
    end
    subgraph RIGHT["Right Zone: Control & Demo Station"]
      LAP["Laptop: Live Dashboard + Simulator + Judges Mode"]
      PWR["5V Low-Voltage Supply + Manual Pump Cutoff Switch"]
    end
  end
```

---

## OSI 7-Layer Mapping, Failure Modes & Mitigations

| Layer                 | Component / Responsibility                                 | Primary Failure Mode                                      | Engineering Mitigation                                                                          |
| :-------------------- | :--------------------------------------------------------- | :-------------------------------------------------------- | :---------------------------------------------------------------------------------------------- |
| **L7 · Application**  | React UI, FastAPI REST, alert workflow, calibration tables | Malformed inputs, stale display, broken access control    | Pydantic validation, server-side RBAC, explicit `STALE` badge with data age                     |
| **L6 · Presentation** | JSON schema, cm / L/min units, NTP UTC ISO 8601 timestamps | Clock drift causing wrong rate-of-rise; unit mismatch     | Boot NTP sync on ESP32; reject stale/future timestamps on ingest                                |
| **L5 · Session**      | WebSocket live channel, hashed device keys, heartbeat      | Silent disconnect or replay of old telemetry frames       | Heartbeat timeout (`DEVICE_OFFLINE`), timestamp + sequence check                                |
| **L4 · Transport**    | TCP for HTTP(S) and WebSocket (instead of UDP)             | Lost state transitions under RF packet drops              | Ordered, acknowledged delivery via TCP                                                          |
| **L3 · Network**      | IPv4 LAN / hotspot addressing or online gateway            | Internet drop or DHCP lease change                        | ESP32 offline ring buffer flushes on reconnect; local Expo Mode needs no internet               |
| **L2 · Data Link**    | IEEE 802.11 Wi-Fi between ESP32 and AP                     | Congested expo hall Wi-Fi interference                    | Local ESP32 safety rules & LED/buzzer run independently of Wi-Fi                                |
| **L1 · Physical**     | 3x HC-SR04, ponding probe, SG90 servo, MOSFET pump         | 5V Echo damage, servo brownout, wall echoes, water splash | Voltage dividers, servo bulk capacitor/separate 5V rail, sequential 60 ms triggers, median-of-5 |
