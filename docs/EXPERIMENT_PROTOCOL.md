# Experiment & Validation Protocol (E01–E08)

JalRakshak reports classification accuracy strictly from recorded physical runs—never from software simulation or unverified assumptions. Until this matrix is executed on the physical benchtop rig, accuracy on the site must read **"Not yet measured"**.

## Test Matrix (Minimum 5 Runs per Condition = ≥ 40 Runs Total)

| Code    | Condition                     | Rig Configuration                                        | Ground Truth Label   |
| :------ | :---------------------------- | :------------------------------------------------------- | :------------------- |
| **E01** | Clear drain — low inflow      | Grate open, 0% pipe blockage, low pump setting           | `NORMAL`             |
| **E02** | Clear drain — high inflow     | Grate open, 0% pipe blockage, high pump setting          | `HIGH_INFLOW`        |
| **E03** | 25% underground blockage      | 25% perforated insert inside 36 mm pipe                  | `SUSPECTED_BLOCKAGE` |
| **E04** | 50% underground blockage      | 50% perforated insert inside 36 mm pipe                  | `SUSPECTED_BLOCKAGE` |
| **E05** | 75% underground blockage      | 75% perforated insert inside 36 mm pipe                  | `SUSPECTED_BLOCKAGE` |
| **E06** | 100% full outlet blockage     | Solid plug in 36 mm pipe                                 | `SUSPECTED_BLOCKAGE` |
| **E07** | Blocked surface grate / inlet | Leaves/plastic sheet covering roadside grate, pipe clear | `SUSPECTED_BLOCKAGE` |
| **E08** | Downstream backwater          | Elevated tailwater weir at downstream outlet             | `BACKWATER`          |

---

## Metrics Recorded per Run

1. **Passive-only prediction** (depth threshold only, without AHDM pulse or ponding probe).
2. **Active AHDM prediction** (`NORMAL`, `SUSPECTED_BLOCKAGE`, `HIGH_INFLOW`, `BACKWATER`, `INCONCLUSIVE`).
3. **Classification accuracy & confusion matrix** (`E01–E08` aggregated across ≥ 40 runs).
4. **False alarm rate** (specifically E02 `HIGH_INFLOW` misclassified as blockage).
5. **Detection latency (s)** from obstruction insertion to state flag.
6. **Pulse recovery time (s)** for `100 ml` injection (`+1.0 cm` rise) to settle within `±0.2 cm` of pre-pulse level.
7. **Estimated outlet discharge (`L/min`)** via `Q_out = A_tank · (dh/dt) + Q_pump`.
8. **Warning lead time before overflow crest (`s`)** when upstream rises toward `13.5 cm`.

---

## Logging & ML Comparison Gate

- Record individual runs via `POST /api/experiments` (JSON) or bulk-import a filled CSV copied from `/data/templates/experiments_blank.csv` or `/data/templates/experiments_template.csv` (keep `row_type=EXAMPLE` on placeholder rows so they are skipped automatically; use `row_type=REAL` only for physical benchtop runs):
  ```bash
  cd backend
  uv run python scripts/import_experiments_csv.py ../data/templates/your_real_runs.csv --db jalrakshak.db
  uv run --with scikit-learn python scripts/compare_rules_vs_ml.py jalrakshak.db
  ```
- Only after `>= 40` real runs are stored may the optional **Decision Tree / Random Forest** comparison run using **Leave-One-Run-Out (LORO)** or stratified cross-validation, reporting variance honestly (Section 15.1).
