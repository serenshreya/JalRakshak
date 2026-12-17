"""
Gated Rules-vs-ML Comparison Script (Section 15).
Reads ONLY real recorded rows from the `experiments` table in SQLite.
Exits cleanly without claiming accuracy if fewer than 40 real E01-E08 runs exist.
"""

from __future__ import annotations

import json
import sqlite3
import sys
from pathlib import Path

MIN_REAL_RUNS = 40


def main(db_path: str = "jalrakshak.db") -> int:
    path = Path(db_path)
    if not path.exists():
        print(f"Database not found at {path}. Needs >= {MIN_REAL_RUNS} real E01-E08 runs.")
        return 0

    conn = sqlite3.connect(path)
    try:
        rows = conn.execute(
            "SELECT code, condition, run_number, measured_values, passive_result, active_result, ground_truth "
            "FROM experiments ORDER BY code, run_number"
        ).fetchall()
    finally:
        conn.close()

    if len(rows) < MIN_REAL_RUNS:
        print(
            f"ML comparison disabled: only {len(rows)} real runs found "
            f"(minimum {MIN_REAL_RUNS} required across E01-E08)."
        )
        return 0

    # Lazy-import scikit-learn only when real experiment rows meet threshold
    try:
        from sklearn.ensemble import RandomForestClassifier
        from sklearn.model_selection import LeaveOneOut, cross_val_score
        from sklearn.tree import DecisionTreeClassifier
    except ImportError:
        print("scikit-learn not installed; install optional ml extras to run comparison.")
        return 1

    X: list[list[float]] = []
    y: list[str] = []
    passive_hits = 0
    active_hits = 0

    for _code, _cond, _run, mv_json, passive, active, gt in rows:
        mv = json.loads(mv_json)
        up = float(mv.get("upstream_cm", 0.0))
        dn = float(mv.get("downstream_cm", 0.0))
        X.append(
            [
                up,
                dn,
                up - dn,
                float(mv.get("discharge_lpm", 0.0)),
                float(mv.get("recovery_time_s") or 0.0),
                1.0 if mv.get("road_wet") else 0.0,
            ]
        )
        y.append(str(gt))
        if passive == gt:
            passive_hits += 1
        if active == gt:
            active_hits += 1

    loo = LeaveOneOut()
    dt = DecisionTreeClassifier(max_depth=4, random_state=42)
    rf = RandomForestClassifier(n_estimators=50, max_depth=5, random_state=42)

    dt_scores = cross_val_score(dt, X, y, cv=loo)
    rf_scores = cross_val_score(rf, X, y, cv=loo)

    print(f"Real runs evaluated (n={len(rows)}, small-sample LORO CV):")
    print(f"  Passive rules accuracy : {passive_hits / len(rows):.3f}")
    print(f"  Active AHDM rules      : {active_hits / len(rows):.3f}")
    print(f"  Decision Tree (LORO)   : {dt_scores.mean():.3f} +/- {dt_scores.std():.3f}")
    print(f"  Random Forest (LORO)   : {rf_scores.mean():.3f} +/- {rf_scores.std():.3f}")
    return 0


if __name__ == "__main__":
    arg_db = sys.argv[1] if len(sys.argv) > 1 else "jalrakshak.db"
    raise SystemExit(main(arg_db))
