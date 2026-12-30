import os
import subprocess
import sys
from pathlib import Path
from sqlalchemy import create_engine, text, inspect

def test_legacy_preservation(tmp_path):
    db=tmp_path/"legacy.db"
    url="sqlite:///"+str(db)
    engine=create_engine(url)
    with engine.begin() as conn:
        conn.execute(text("CREATE TABLE users (id INTEGER PRIMARY KEY, name VARCHAR(100), email VARCHAR(255), password_hash VARCHAR(255), created_at TIMESTAMP)"))
        conn.execute(text("INSERT INTO users VALUES (1,'Legacy','old@example.com','old_hash',NULL)"))
        conn.execute(text("CREATE TABLE interview_answers (id INTEGER PRIMARY KEY,user_id INTEGER,answer TEXT)"))
        conn.execute(text("INSERT INTO interview_answers VALUES (1,1,'legacy answer')"))
    env={**os.environ,"DATABASE_URL":url}
    subprocess.run([sys.executable,"-m","alembic","upgrade","head"],cwd=Path(__file__).resolve().parents[1],env=env,check=True)
    assert "coach_turns" in inspect(engine).get_table_names()
    with engine.connect() as conn:
        assert conn.execute(text("SELECT answer FROM interview_answers")).scalar()=="legacy answer"
        assert conn.execute(text("SELECT password_hash FROM users")).scalar()=="old_hash"
        assert conn.execute(text("SELECT count(*) FROM coach_sessions")).scalar()==0
