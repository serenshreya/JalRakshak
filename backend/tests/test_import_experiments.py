import importlib.util
import json
import sqlite3
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from scripts.compare_rules_vs_ml import MIN_REAL_RUNS, main as compare_main
from scripts.import_experiments_csv import import_csv


def test_template_example_row_is_skipped_never_imported(tmp_path: Path):
    template_csv = Path(__file__).resolve().parents[2] / "data" / "templates" / "experiments_template.csv"
    db_file = tmp_path / "exp_test.db"

    imported, skipped = import_csv(template_csv, db_path=db_file)
    assert imported == 0
    assert skipped == 1


def test_real_csv_import_feeds_compare_rules_vs_ml(tmp_path: Path, capsys):
    csv_file = tmp_path / "real_runs.csv"
    rows = [
        "row_type,code,condition,run_number,upstream_cm,downstream_cm,discharge_lpm,recovery_time_s,road_wet,passive_result,active_result,ground_truth,notes"
    ]
    rows.append("EXAMPLE,E04,50% underground blockage,1,9.4,2.1,1.3,18.5,false,NORMAL,SUSPECTED_BLOCKAGE,SUSPECTED_BLOCKAGE,EXAMPLE")

    conditions = [
        ("E01", "Clear low inflow", 3.5, 2.8, 1.8, 5.2, "false", "NORMAL", "NORMAL", "NORMAL"),
        ("E02", "Clear high inflow", 10.2, 8.9, 5.4, 6.1, "false", "SUSPECTED_BLOCKAGE", "HIGH_INFLOW", "HIGH_INFLOW"),
        ("E03", "25% underground blockage", 6.8, 3.0, 2.2, 11.4, "false", "NORMAL", "SUSPECTED_BLOCKAGE", "SUSPECTED_BLOCKAGE"),
        ("E04", "50% underground blockage", 8.9, 2.3, 1.4, 17.8, "false", "SUSPECTED_BLOCKAGE", "SUSPECTED_BLOCKAGE", "SUSPECTED_BLOCKAGE"),
        ("E05", "75% underground blockage", 10.4, 1.5, 0.7, 26.5, "false", "SUSPECTED_BLOCKAGE", "SUSPECTED_BLOCKAGE", "SUSPECTED_BLOCKAGE"),
        ("E06", "100% full outlet blockage", 11.2, 0.5, 0.1, "", "false", "SUSPECTED_BLOCKAGE", "SUSPECTED_BLOCKAGE", "SUSPECTED_BLOCKAGE"),
        ("E07", "Blocked grate", 2.2, 1.8, 0.4, 4.9, "true", "NORMAL", "SUSPECTED_BLOCKAGE", "SUSPECTED_BLOCKAGE"),
        ("E08", "Downstream backwater", 9.6, 8.8, 1.2, 15.0, "false", "HIGH_INFLOW", "BACKWATER", "BACKWATER"),
    ]
    for code, cond, up, dn, q, rec, wet, pas, act, gt in conditions:
        for run in range(1, 6):
            rows.append(f"REAL,{code},{cond},{run},{up},{dn},{q},{rec},{wet},{pas},{act},{gt},synthetic test fixture")

    csv_file.write_text("\n".join(rows), encoding="utf-8")
    db_file = tmp_path / "exp_40.db"

    imported, skipped = import_csv(csv_file, db_path=db_file)
    assert imported == MIN_REAL_RUNS
    assert skipped == 1

    conn = sqlite3.connect(db_file)
    try:
        db_rows = conn.execute("SELECT code, measured_values FROM experiments").fetchall()
    finally:
        conn.close()
    assert len(db_rows) == MIN_REAL_RUNS
    sample_mv = json.loads(db_rows[0][1])
    assert set(sample_mv.keys()) == {"upstream_cm", "downstream_cm", "discharge_lpm", "recovery_time_s", "road_wet"}

    capsys.readouterr()
    rc = compare_main(str(db_file))
    captured = capsys.readouterr().out
    assert "ML comparison disabled" not in captured
    if importlib.util.find_spec("sklearn") is None:
        assert rc == 1
        assert "scikit-learn not installed" in captured
    else:
        assert rc == 0
        assert "Random Forest (LORO)" in captured


def test_unlabelled_row_type_is_rejected(tmp_path: Path):
    csv_file = tmp_path / "bad.csv"
    csv_file.write_text(
        "row_type,code,condition,run_number,upstream_cm,downstream_cm,discharge_lpm,recovery_time_s,road_wet,passive_result,active_result,ground_truth,notes\n"
        ",E01,Clear,1,3.0,2.5,1.5,5.0,false,NORMAL,NORMAL,NORMAL,\n",
        encoding="utf-8",
    )
    with pytest.raises(ValueError, match="row_type must be 'REAL'"):
        import_csv(csv_file, db_path=tmp_path / "bad.db")
