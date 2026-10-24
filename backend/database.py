import os
import json
import sqlite3
import datetime
from pathlib import Path
from typing import Optional, Dict, Any, List

# Check environment variables
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("DB_NAME", "resume_ai_db")

mongo_client = None
mongo_db = None
USE_SQLITE_FALLBACK = False

try:
    import pymongo
    client = pymongo.MongoClient(MONGODB_URI, serverSelectionTimeoutMS=1000)
    # Ping database to confirm connection
    client.admin.command('ping')
    mongo_client = client
    mongo_db = client[DB_NAME]
    print(f"Connected to MongoDB successfully at {MONGODB_URI}")
except Exception as e:
    USE_SQLITE_FALLBACK = True
    print(f"MongoDB not available ({e}). Using embedded SQLite database fallback.")

# SQLite initialization for seamless local operation
DATA_DIR = Path(__file__).resolve().parent / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)
SQLITE_DB_PATH = DATA_DIR / "resume_ai.db"

def init_sqlite():
    try:
        conn = sqlite3.connect(SQLITE_DB_PATH)
        cursor = conn.cursor()
        cursor.execute("PRAGMA integrity_check;")
        res = cursor.fetchone()
        if not res or res[0] != "ok":
            raise sqlite3.DatabaseError("Database integrity check failed")
    except sqlite3.DatabaseError as de:
        print(f"Notice: Resetting SQLite database due to integrity check ({de}).")
        conn.close()
        if SQLITE_DB_PATH.exists():
            try:
                SQLITE_DB_PATH.unlink()
            except Exception:
                pass
        conn = sqlite3.connect(SQLITE_DB_PATH)
        cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        hashed_password TEXT NOT NULL,
        created_at TEXT NOT NULL
    )
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS resumes (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        title TEXT NOT NULL,
        template TEXT NOT NULL,
        data TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    """)
    conn.commit()
    conn.close()

if USE_SQLITE_FALLBACK:
    init_sqlite()

# ----------------- Database CRUD Functions -----------------

def create_user(user_id: str, name: str, email: str, hashed_password: str) -> Dict[str, Any]:
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()
    user_doc = {
        "id": user_id,
        "name": name,
        "email": email.lower().strip(),
        "hashed_password": hashed_password,
        "created_at": now,
    }

    if not USE_SQLITE_FALLBACK and mongo_db is not None:
        mongo_doc = {**user_doc, "_id": user_id}
        mongo_db.users.insert_one(mongo_doc)
    else:
        conn = sqlite3.connect(SQLITE_DB_PATH)
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO users (id, name, email, hashed_password, created_at) VALUES (?, ?, ?, ?, ?)",
            (user_id, name, email.lower().strip(), hashed_password, now),
        )
        conn.commit()
        conn.close()

    return {"id": user_id, "name": name, "email": email, "created_at": now}

def get_user_by_email(email: str) -> Optional[Dict[str, Any]]:
    clean_email = email.lower().strip()
    if not USE_SQLITE_FALLBACK and mongo_db is not None:
        user = mongo_db.users.find_one({"email": clean_email})
        if user:
            return {
                "id": str(user.get("_id") or user.get("id")),
                "name": user["name"],
                "email": user["email"],
                "hashed_password": user["hashed_password"],
                "created_at": user.get("created_at"),
            }
        return None
    else:
        conn = sqlite3.connect(SQLITE_DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, email, hashed_password, created_at FROM users WHERE email = ?", (clean_email,))
        row = cursor.fetchone()
        conn.close()
        if row:
            return {
                "id": row[0],
                "name": row[1],
                "email": row[2],
                "hashed_password": row[3],
                "created_at": row[4],
            }
        return None

def get_user_by_id(user_id: str) -> Optional[Dict[str, Any]]:
    if not USE_SQLITE_FALLBACK and mongo_db is not None:
        user = mongo_db.users.find_one({"_id": user_id}) or mongo_db.users.find_one({"id": user_id})
        if user:
            return {
                "id": str(user.get("_id") or user.get("id")),
                "name": user["name"],
                "email": user["email"],
                "created_at": user.get("created_at"),
            }
        return None
    else:
        conn = sqlite3.connect(SQLITE_DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, email, created_at FROM users WHERE id = ?", (user_id,))
        row = cursor.fetchone()
        conn.close()
        if row:
            return {
                "id": row[0],
                "name": row[1],
                "email": row[2],
                "created_at": row[3],
            }
        return None

def save_resume(resume_id: str, user_id: str, title: str, template: str, data: Dict[str, Any]) -> Dict[str, Any]:
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()
    if not USE_SQLITE_FALLBACK and mongo_db is not None:
        doc = {
            "_id": resume_id,
            "id": resume_id,
            "user_id": user_id,
            "title": title,
            "template": template,
            "data": data,
            "updated_at": now,
        }
        mongo_db.resumes.replace_one({"_id": resume_id}, doc, upsert=True)
    else:
        conn = sqlite3.connect(SQLITE_DB_PATH)
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO resumes (id, user_id, title, template, data, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                title = excluded.title,
                template = excluded.template,
                data = excluded.data,
                updated_at = excluded.updated_at
            """,
            (resume_id, user_id, title, template, json.dumps(data), now),
        )
        conn.commit()
        conn.close()

    return {
        "id": resume_id,
        "user_id": user_id,
        "title": title,
        "template": template,
        "data": data,
        "updated_at": now,
    }

def get_resumes_by_user(user_id: str) -> List[Dict[str, Any]]:
    if not USE_SQLITE_FALLBACK and mongo_db is not None:
        resumes = list(mongo_db.resumes.find({"user_id": user_id}).sort("updated_at", -1))
        return [
            {
                "id": str(r.get("_id") or r.get("id")),
                "title": r.get("title", "Untitled Resume"),
                "template": r.get("template", "modern"),
                "data": r.get("data", {}),
                "updated_at": r.get("updated_at"),
            }
            for r in resumes
        ]
    else:
        conn = sqlite3.connect(SQLITE_DB_PATH)
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id, title, template, data, updated_at FROM resumes WHERE user_id = ? ORDER BY updated_at DESC",
            (user_id,),
        )
        rows = cursor.fetchall()
        conn.close()
        return [
            {
                "id": row[0],
                "title": row[1],
                "template": row[2],
                "data": json.loads(row[3]),
                "updated_at": row[4],
            }
            for row in rows
        ]

def delete_resume(resume_id: str, user_id: str) -> bool:
    if not USE_SQLITE_FALLBACK and mongo_db is not None:
        res = mongo_db.resumes.delete_one({"_id": resume_id, "user_id": user_id})
        return res.deleted_count > 0
    else:
        conn = sqlite3.connect(SQLITE_DB_PATH)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM resumes WHERE id = ? AND user_id = ?", (resume_id, user_id))
        deleted = cursor.rowcount > 0
        conn.commit()
        conn.close()
        return deleted
