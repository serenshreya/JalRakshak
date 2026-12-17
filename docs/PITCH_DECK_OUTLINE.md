# Pitch Deck Outline — JalRakshak (12 Slides)

1. **Title**: _JalRakshak — Detect before disaster._ Intelligent Self-Diagnosing Stormwater Drainage System (Aarogya Niriksha · Vadodara, Gujarat · Theme: _Young Innovators for Viksit Bharat_).
2. **Before / After**: _Before:_ blockages discovered only after street waterlogging and traffic disruption. _After:_ active pulse testing flags suspected grate or pipe obstructions early with actionable alerts.
3. **The 3-Situations Problem**: Heavy rainfall vs. surface grate/inlet blockage vs. underground pipe blockage—why a single passive water-level sensor misclassifies them.
4. **Local Vadodara Context**: Cited Feb 2025 VMC/VUDA pre-monsoon desilting (Ajwa crossroads to Sikandarpura) & WHO/NVBDCP stagnant-water health risk framing (no invented statistics).
5. **Solution — Active Hydraulic Diagnostic Mechanism (AHDM)**: Multi-point HC-SR04 + roadside ponding probe + SG90 ~100 ml controlled fluid pulse (`+1.0 cm` in `10×10 cm` chamber).
6. **System Architecture & Safety**: 5-tier stack (ESP32 -> Wi-Fi -> FastAPI -> SQLite -> React); ESP32 local overflow safety gate (`<= 10.5 cm`), sequential `65 ms` triggers, 60-frame offline ring buffer.
7. **Live Demo / Simulator**: Interactive cross-section & 2–3 minute benchtop sequence (Normal -> Heavy Rain -> 65% Blockage -> AHDM Pulse -> Alert -> Cleared).
8. **Prior Art & Research Gap**: Honest acknowledgement of passive IoT sewer/culvert studies (`Measurement 2024`, `Processes 2023`, `US 12,363,513 B2`); proposed invention (_prior-art search pending_).
9. **Validation Plan (`E01–E08`)**: 8 conditions × ≥5 runs = ≥40 runs; accuracy currently marked _"Not yet measured"_ until bench runs are logged.
10. **Prototype Cost & Build**: ~₹2,129 benchtop BOM estimate (`₹399` ESP32 retail listing + estimates); ₹900–1,200 minimum prototype vs. ₹2,000–2,500 recommended expo rig.
11. **Municipal Scaling & Business Model**: Benchtop vs. field requirements (IP67/IP68 sensors, debris-proof valves, LoRaWAN, site calibration); ULB / Smart City / Industrial Estate pilot assumptions.
12. **Limits & Next Steps**: Does not stop extreme cloudbursts or river overflow; Stage 1 `E01–E08` calibration -> Stage 2 ruggedized node -> Stage 3 municipal pilot.
