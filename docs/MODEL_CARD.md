# Model Card — Hydraulic Rules vs. Small-Sample ML (Section 15)

- **Model Status**: **DISABLED / UNTRAINED** — awaiting `>= 40` physical benchtop runs (`E01–E08`).
- **Primary Classifier (Active)**: Deterministic rule-based hydraulic classifier (`backend/app/analysis/classifier.py`) reading thresholds from `calibration_baselines`. Safety checks run unconditionally on the ESP32 (`firmware/src/main.cpp`) and override any software model.
- **Proposed ML Comparison (Phase 6 Scaffold)**: `backend/scripts/compare_rules_vs_ml.py` trains a shallow `DecisionTreeClassifier` and `RandomForestClassifier` (fixed `random_state=42`) strictly on real recorded `experiments` rows (`>= 40` rows) using **Leave-One-Run-Out (LORO)** cross-validation.
- **Inputs**: `upstream_cm`, `downstream_cm`, `head_diff_cm`, `discharge_lpm`, `recovery_time_s`, `road_wet`.
- **Prohibitions & MLOps Hygiene**:
  - Never train on synthetic/simulated data to claim real accuracy.
  - Never load untrusted `.pkl` files (`skops` or in-memory training from SQLite rows only).
  - Never allow any ML model or optional LLM summary to alter ESP32 safety gates or override `SENSOR_FAULT`.
