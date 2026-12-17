# Future Roadmap — JalRakshak

## Stage 1 — Benchtop Validation (Immediate Post-Expo)

- Complete physical assembly of the `90 × 45 cm` demonstration rig and measure `A_tank` and `Q_pump`.
- Execute all `>= 40` runs across `E01–E08` (`EXPERIMENT_PROTOCOL.md`) and replace `UNCALIBRATED_DEFAULT` thresholds in `calibration_baselines`.
- Run `backend/scripts/compare_rules_vs_ml.py` with Leave-One-Run-Out cross-validation to test whether Decision Tree / Random Forest improves on deterministic hydraulic rules.

## Stage 2 — Ruggedized Hardware Prototype (V2)

- Upgrade `HC-SR04` to waterproof IP67/IP68 ultrasonic probes (e.g., JSN-SR04T) or submersible pressure transducers.
- Replace SG90 hobby flap with a debris-tolerant actuated flushing/dosing valve or hydrograph-recession trigger.
- Add solar + LiFePO4 battery management and LoRaWAN / NB-IoT telemetry for underground catch-basins.

## Stage 3 — Municipal Pilot & Calibration (V3)

- Partner with an Urban Local Body (e.g., Vadodara Municipal Corporation) or industrial estate for 3–5 hotspot catch-basins.
- Calibrate chamber geometry and outfall backwater curves per site; integrate GIS maintenance ticket export.
- Conduct formal legal review of `Privacy Policy` (DPDP Act 2023) and complete prior-art patentability evaluation before commercial licensing.
