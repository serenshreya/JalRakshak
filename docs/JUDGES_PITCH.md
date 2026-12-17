# Judges Pitch, Demo Script & Q&A Bank — JalRakshak

## 1. The 15 Pitch Points

1. **One-line intro**: _JalRakshak ("Detect before disaster") is an intelligent stormwater drainage monitor that pairs multi-point sensing with an active 100 ml hydraulic test pulse to diagnose drain blockages before roads flood._
2. **Problem**: Roadside drains clog invisibly with plastics, leaves, and silt; passive single-point depth sensors cannot distinguish heavy rainfall from surface grate clogging or underground pipe blockages.
3. **Solution**: ESP32 reads upstream, downstream, and tank ultrasonic depths plus a roadside ponding probe, and runs the **Active Hydraulic Diagnostic Mechanism (AHDM)** when safe overflow clearance exists.
4. **Why existing solutions fall short**: Passive level-only monitors (already documented in literature and patents) cannot reliably separate surge rainfall from partial pipe constriction or surface grate clogging without flow velocity or active excitation.
5. **Differentiation (Proposed Research Gap)**: Proposed invention (_prior-art search pending_): whether a low-cost independently actuated ~100 ml test-pulse chamber improves separation of rainfall vs. inlet vs. downstream blockages.
6. **System architecture**: 5-tier design — ESP32 Edge -> Wi-Fi LAN/HTTPS -> FastAPI + Calibration Classifier -> SQLite/PostgreSQL -> React Control-Room UI (`docs/ARCHITECTURE.md`).
7. **Workflow**: Measure -> Local safety clearance check -> Open servo flap (`100 ml`) -> Track recovery & tank `dh/dt` -> Classify -> Flag alert & dispatch (`How It Works`).
8. **Stack justification**: React + TypeScript (60 fps custom SVG simulator, strict CSP, SEO static HTML, multi-role UI) + FastAPI/Python (Pydantic validation, async WebSockets, scikit-learn readiness) + ESP32 C++ (`docs/TECH_STACK.md`).
9. **Feasibility**: Proven benchtop parts, deterministic rule-based classifier first, works offline on a local hotspot at the expo.
10. **Real-world municipal requirements**: Benchtop uses HC-SR04 and SG90 servo; real municipal deployment requires IP67/IP68 ultrasonic or pressure sensors, debris-resistant flushing valves, LoRaWAN/NB-IoT, solar power, and site-specific calibration.
11. **Estimated cost**: Benchtop rig estimate is **~₹2,129** (ESP32 ₹399 real retail listing; all other lines budget estimates). Minimum working prototype ~₹900–1,200; recommended expo rig ~₹2,000–2,500.
12. **Scalability**: Modular node design (`JR-01`, `JR-02`, ...), per-device hashed API keys, calibration baseline table per drain geometry.
13. **Business model**: B2G / B2B pilots with Municipal Corporations (e.g., VMC/smart cities), industrial estates, and university campuses (hardware + maintenance software; pricing marked as assumption).
14. **Social & economic impact**: Earlier targeted desilting reduces road waterlogging disruptions and mitigates stagnant-water vector/waterborne disease exposure (WHO/NVBDCP context; zero invented numbers).
15. **Limitations & future scope**: Does not stop extreme rainfall beyond pipe capacity or river flooding; accuracy currently marked _"Not yet measured"_ pending 40+ runs (`E01–E08`).

---

## 2. 2–3 Minute Live Demo Script

1. **0:00–0:30 (Normal)**: Pump on low flow, clear pipe -> Green LED, Dashboard shows `NORMAL` (`~2 cm` chambers, fast recovery).
2. **0:30–1:00 (Heavy Rainfall)**: Increase pump flow -> Both chambers rise together; discharge climbs; Dashboard classifies `HIGH_INFLOW` (avoids false alarm).
3. **1:00–1:40 (Insert Partial Blockage)**: Drop perforated insert into the 36 mm pipe -> Upstream rises while downstream drops (`Δh > 3 cm`).
4. **1:40–2:15 (Active Pulse & Alert)**: Trigger AHDM `100 ml` flap -> slow recovery confirms `SUSPECTED_BLOCKAGE`, Dashboard raises alert & logs transition (`Acknowledge -> Dispatch`).
5. **2:15–2:45 (Clear Obstruction)**: Remove insert -> levels equalize and alert flags auto-cleared pending operator resolution.

---

## 3. Difficult Judge Questions & Honest Answers (27 Q&As)

1. **What is the working prototype today vs. proposed future functionality?**
   Working today: full React platform, 6-scenario physics simulator, FastAPI + SQLite + WebSocket backend, RBAC alert triage, and ESP32 firmware with local safety gate. Future: running 40+ physical E01–E08 bench calibration runs and upgrading to IP67/IP68 industrial hardware.
2. **How accurate is it?**
   Honest answer: **Not yet measured** on physical runs. We refuse to quote synthetic accuracy as real evidence; accuracy will be published only after completing `E01–E08` (≥5 runs each).
3. **What if the internet fails?**
   Expo Mode runs completely offline on a local router/hotspot. Even if Wi-Fi drops entirely, the ESP32 enforces overflow safety checks locally, drives LEDs/buzzer, and buffers up to 60 readings in RAM.
4. **What happens with wrong or faulty sensor data?**
   Median-of-5 filtering rejects single-ping spikes; out-of-range (`<2 cm` or `>40 cm`), impossible step jumps (`>6 cm/s`), and stuck identical readings trigger `SENSOR_FAULT` ("check sensor") rather than a false blockage alarm.
5. **Where is the AI? Why not use AI for everything?**
   Rules come first because safety, explainability, and reliability at the edge with small data (`~40` runs) demand deterministic thresholds. Optional Decision Tree / Random Forest comparison on the Experiments page stays disabled until real `E01–E08` runs exist, and ESP32 safety rules always override any model.
6. **Is this patented?**
   No. We explicitly state: _"Proposed invention; prior-art search pending."_ Existing IoT sewer/culvert monitors (e.g., `US 12,363,513 B2`, `Measurement 2024`) are cited honestly as prior art.
7. **Who pays for municipal deployment?**
   Urban Local Bodies (ULBs), Smart City SPVs, industrial park operators, and large campus estates—as stormwater maintenance optimization and flood-hotspot monitoring.
8. **What are its cybersecurity weaknesses?**
   In Expo LAN mode, HTTP lacks TLS (accepted scoped LAN risk). An attacker physically extracting a device API key from flash could forge readings for that node; mitigated via per-device hashed keys, key rotation, timestamp/seq_no replay checks, and ESP32 local safety interlocks.
9. **Can an attacker trigger the servo remotely to flood the drain?**
   No: the ESP32 enforces `upstream_cm <= 10.5 cm` locally before moving the SG90 servo, ignoring any remote `RUN_AHDM_TEST` command when clearance is unsafe.
10. **Why not just use a flow meter?**
    Inline paddle/turbine flow meters jam immediately in trash-heavy stormwater; estimating `Q_out` from tank `dh/dt` + calibrated pump flow avoids moving parts inside dirty flow.
11. **How accurate is tank-balance discharge?**
    Limited to ~1 decimal place (`±0.2–0.3 L/min` on benchtop) due to HC-SR04 mm jitter; smoothed with a 10-sample linear regression slope.
12. **How do you detect grate/inlet blockage if water never reaches the chamber?**
    Via the proposed roadside ponding probe (pulsed GPIO or sealed reed float switch) paired with low upstream chamber depth—flagged as `INLET / GRATE BLOCKAGE SUSPECTED`.
13. **What if the ponding probe fails or isn't installed?**
    Without it, surface grate blockage is downgraded to inferred-only / lower confidence.
14. **Why React + FastAPI instead of Streamlit?**
    Multi-page SEO prerendering, 60 fps custom SVG physics diagrams, strict CSP, WCAG AA responsive control room, and RBAC WebSockets.
15. **Will HC-SR04 sensors survive real monsoon sewers?**
    No—HC-SR04 is strictly for the ₹2,129 benchtop model. Field deployment requires IP67/IP68 waterproof ultrasonic (e.g., JSN-SR04T) or submersible pressure sensors.
16. **Won't a 100 ml pulse do nothing in a real 1-meter municipal storm drain?**
    Correct! In the benchtop model (`100 cm²` chamber), `100 ml = +1.0 cm`. Real municipal manholes would scale to a timed hydrant/solenoid flush pulse or passive hydrograph-recession analysis.
17. **Why trigger the 3 HC-SR04 sensors sequentially?**
    Firing multiple 40 kHz sensors simultaneously causes acoustic crosstalk; `65 ms` spacing eliminates echo interference.
18. **Why does the SG90 servo need decoupling?**
    Servo stall current spikes can dip the 5 V / 3.3 V rail and brown out the ESP32 Wi-Fi radio.
19. **What prevents the ESP32 from hanging in the field?**
    15-second hardware task watchdog (`esp_task_wdt`) plus non-blocking timeouts.
20. **What if signals contradict each other?**
    The classifier returns `INCONCLUSIVE` and requests visual manual inspection rather than guessing.
21. **Why is the website named Aarogya Niriksha?**
    Option (A) frames Aarogya Niriksha as an umbrella public-health & environment platform hosting JalRakshak, citing WHO/NVBDCP links between stagnant stormwater and vector/waterborne diseases—centralized in one config file if rebranding to JalRakshak-only is preferred.
22. **Do judges or citizens need to log in?**
    No—public visitors and judges get full read-only access and the simulator with zero account required.
23. **How do you handle stale dashboard data?**
    If telemetry age exceeds 15 s, the mode banner and dashboard display `STALE` with exact seconds elapsed; after timeout, status becomes `DEVICE_OFFLINE`.
24. **Why TCP instead of UDP for telemetry?**
    TCP guarantees ordered, acknowledged delivery of safety and alert transitions without silent packet loss.
25. **How do you prevent SQL injection or XSS?**
    Parameterized SQLAlchemy ORM queries, Pydantic schema validation, React JSX escaping, and strict CSP headers.
26. **Can this prevent river flooding or cloudbursts?**
    No—it detects obstructions within existing drainage capacity; it cannot expand pipe diameter during extreme cloudbursts or river overflow.
27. **What is your immediate next engineering milestone?**
    Completing physical assembly of the ₹2,129 rig and running all 40+ trials (`E01–E08`) to replace uncalibrated default thresholds with measured data.
