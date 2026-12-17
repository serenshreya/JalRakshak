import sqlite3
import tempfile
from pathlib import Path

from scripts.compare_rules_vs_ml import MIN_REAL_RUNS, main


def test_ml_comparison_stays_disabled_without_real_runs(capsys):
    with tempfile.NamedTemporaryFile(suffix=".db", delete=False) as tf:
        db_path = tf.name
    try:
        conn = sqlite3.connect(db_path)
        try:
            conn.execute(
                "CREATE TABLE experiments (id INTEGER PRIMARY KEY, code TEXT, condition TEXT, "
                "run_number INTEGER, measured_values TEXT, passive_result TEXT, active_result TEXT, ground_truth TEXT)"
            )
            conn.commit()
        finally:
            conn.close()

        rc = main(db_path)
        assert rc == 0
        out = capsys.readouterr().out
        assert f"minimum {MIN_REAL_RUNS} required" in out
    finally:
        Path(db_path).unlink(missing_ok=True)
