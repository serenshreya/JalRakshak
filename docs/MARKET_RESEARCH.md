# Market Research & Prior Art Analysis — JalRakshak

## 1. Researched Facts (Cited Public Sources)

- **Sanitary & Stormwater IoT Monitoring Already Exists**:
  - _Faris et al. (Measurement, 2024, DOI `10.1016/j.measurement.2024.114146`)_ demonstrated low-power manhole level sensors + 4G + decision rules for real-time sanitary sewer blockage detection.
  - _Zhao et al. (Processes, 2023, DOI `10.3390/pr11010161`)_ used upstream/downstream ultrasonic level range and rate-of-change in rural sewer pilot/full-scale trials.
  - _Hao et al. (Water, 2021, DOI `10.3390/w13060826`)_ studied inlet discharge capacity across clogging regimes (weir-like vs. orifice-like transitions).
  - _Iqbal et al. (`arXiv:2103.10930`)_ applied ML regression on upstream/downstream culvert depths, velocity, and discharge in a lab flume.
- **Patented Prior Art**:
  - `US 12,363,513 B2` (granted July 2025): rainwater drainage network monitoring with blockage-sensing module + LPWAN wireless module.
  - `US 12,252,874 B2` (granted March 2025): decoupling tidal backwater effects from stormwater depth time-series.
  - `US 8,220,484`: sewer sensor network estimating partial blockage between nodes.
  - `US 9,541,432` (family): wide-area flow monitoring with flow-control actuators.
- **Local Vadodara Need (Link-only Cited Context)**:
  - _The Times of India (Feb 2025)_ reported joint VMC/VUDA pre-monsoon desilting, deepening, and widening of major eastern Vadodara drains (Ajwa crossroads towards Sikandarpura) to address recurring waterlogging.
  - WHO WASH and India NVBDCP/MoHFW public guidance document that post-flood stagnant water elevates vector-borne (dengue, malaria) and waterborne disease risk.

## 2. Identified Research Gap (Honest Scope)

JalRakshak does **not** claim IoT water-level drain monitoring is novel. The proposed research question is specifically whether adding a **low-cost, independently actuated ~100 ml hydraulic test chamber** (AHDM) improves separation of heavy rainfall vs. grate clogging vs. downstream pipe blockage compared against passive depth rules alone.

## 3. Unverified Claims Left Out

- No invented TAM/SAM/SOM market-size numbers or municipal budget estimates are included.
- Pending Crossref/URL items listed in `src/data/vetted_sources_seed.json` (`papers_unverified_do_not_cite_until_checked`) are excluded from published claims until verified.
