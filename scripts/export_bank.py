"""Generate the public offline bank from the canonical reviewed dataset."""
import json, sys
from dataclasses import asdict
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"backend"))
from app.services.question_bank import BANK
(ROOT/"frontend/src/data/bank.json").write_text(json.dumps([asdict(q) for q in BANK],ensure_ascii=False,separators=(",",":"))+"\n")
