import json
import os
import sqlite3
from pathlib import Path

DB_PATH = Path(os.environ.get("AQUAROUTE_DB", "aquaroute.sqlite3"))


def connect():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(DB_PATH)
    db.row_factory = sqlite3.Row
    db.execute("CREATE TABLE IF NOT EXISTS runs (id TEXT PRIMARY KEY, idem_key TEXT UNIQUE NOT NULL, request TEXT NOT NULL, response TEXT NOT NULL)")
    return db


def create(id_: str, key: str, request: dict, response: dict):
    with connect() as db:
        db.execute("INSERT INTO runs VALUES (?, ?, ?, ?)", (id_, key, json.dumps(request, sort_keys=True), json.dumps(response, sort_keys=True)))


def by_key(key: str):
    with connect() as db:
        row = db.execute("SELECT request,response FROM runs WHERE idem_key=?", (key,)).fetchone()
        return (json.loads(row["request"]), json.loads(row["response"])) if row else None


def by_id(id_: str):
    with connect() as db:
        row = db.execute("SELECT response FROM runs WHERE id=?", (id_,)).fetchone()
        return json.loads(row["response"]) if row else None
