# Project Overview — JalRakshak

## 1. Problem Statement

Urban roadside stormwater drains frequently choke with single-use plastics, fallen leaves, and construction silt. Because obstructions happen beneath road grates or inside buried conduits, municipal teams typically discover blockages only after surface flooding disrupts traffic and leaves stagnant water behind.

A single passive water-level sensor cannot reliably distinguish:

1. **Heavy rainfall** in a clear drain (both chambers full, high outflow).
2. **Surface inlet / grate blockage** (road surface ponding while the upstream chamber remains low).
3. **Underground / downstream blockage** (upstream head high, downstream low, reduced outflow).

## 2. Solution: Active Hydraulic Diagnostic Mechanism (AHDM)

JalRakshak combines multi-point chamber water-level sensing (`3× HC-SR04`) and a roadside ponding probe with a servo-actuated **~100 ml diagnostic test chamber**:

- **Local Safety First**: The ESP32 releases the test pulse only if `upstream_cm <= 10.5 cm` (safe overflow clearance).
- **Hydraulic Response Analysis**: Recovery time, chamber head difference (`Δh`), and tank-balance discharge (`Q_out`) are evaluated against a database calibration baseline.
- **No Guessing**: Conflicting signals route to `INCONCLUSIVE` (requesting manual inspection); faulty sensor frames route to `SENSOR_FAULT`.

## 3. Target Users

- **Expo Judges & Public Visitors** (no login): Home, Simulator, How It Works, Build & Cost, Judges Mode.
- **Municipal / Estate Operators** (authenticated): Live Dashboard, Maintenance Alerts triage & dispatch, Drain Map.
- **Researchers & Students**: Experiments `E01–E08`, Open Data context.
- **Administrators**: Device key lifecycle, calibration thresholds, audit logs, collector switches.

## 4. Honesty Notice

- Proposed invention (_prior-art search pending_). Passive IoT level monitoring already exists and is cited in `docs/MARKET_RESEARCH.md` and `/references`.
- Software simulation outputs, demo node `JR-014`, and uncalibrated default thresholds are clearly marked throughout the UI until physical runs `E01–E08` are completed.
