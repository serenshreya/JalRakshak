# Business Model & Lean Canvas — JalRakshak

> **Honesty notice:** Every market figure, pricing tier, and deployment cost below is explicitly labelled either **Researched Fact (Cited)** or **Assumption**. Zero customer contracts, revenues, or market-size numbers are fabricated.

---

## 1. Lean Canvas

| Block                        | Content                                                                                                                                   |
| :--------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| **Problem**                  | Reactive desilting after street flooding; single depth sensors misclassify heavy rainfall vs. blocked grates vs. underground pipe clogs.  |
| **Customer Segments**        | **Assumed:** Municipal Corporations (ULBs, e.g., VMC), Smart City SPVs, GIDC industrial estates, large university & hospital campuses.    |
| **Unique Value Proposition** | Active 100 ml hydraulic excitation distinguishes rain surges from surface vs. subsurface blockages with explainable rules.                |
| **Solution**                 | Multi-point level + ponding sensing, fail-safe ESP32 AHDM actuator, and dispatch-ready Maintenance Alerts dashboard.                      |
| **Channels**                 | Municipal pre-monsoon tenders, Smart City innovation pilots, university campus estates, engineering expo demonstrations (**Assumption**). |
| **Revenue Streams**          | Hardware pilot kit + annual calibration/monitoring software maintenance tier (**Assumption**; pricing unvalidated).                       |
| **Cost Structure**           | Benchtop demo ~₹2,129 (**Estimate**); ruggedized field node ₹12,000–₹25,000 (**Assumption**); cloud hosting + field calibration labor.    |
| **Key Metrics**              | False-alarm reduction on heavy rain (`E02`), blockage detection lead time before overflow crest, alert-to-dispatch turnaround.            |
| **Unfair Advantage**         | Proposed active excitation gap (_prior-art search pending; not patented_).                                                                |

---

## 2. Unit Economics Assumptions (Municipal Pilot)

- **Benchtop Prototype BOM**: ~₹2,129 (`₹399` ESP32 real retail listing + estimated component allowances).
- **Field Pilot Node Hardware (ASSUMPTION)**: `₹12,000 – ₹25,000 / node` covering IP67/IP68 ultrasonic or pressure transducers, stainless debris-resistant flushing/solenoid valve, solar/LiFePO4 power pack, LoRaWAN/NB-IoT modem, and civil chamber mounting.
- **Annual O&M / Software (ASSUMPTION)**: Priced per monitored hotspot junction after validating false-alarm savings in a municipal ward pilot.

---

## 3. SWOT Summary

- **Strengths**: Separates rain surge from inlet & pipe obstructions; local ESP32 safety interlocks; offline-capable Expo Mode.
- **Weaknesses**: Physical `E01–E08` accuracy not yet measured; benchtop HC-SR04/SG90 components are not weatherproof.
- **Opportunities**: Pre-monsoon municipal desilting digitization (e.g., VMC/VUDA drives in Vadodara); Smart Cities climate resilience.
- **Threats**: Established passive ultrasonic/radar vendors (`US 12,363,513 B2` prior art), severe monsoon fouling, and slow municipal procurement cycles.
