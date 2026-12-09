import sqlite3
from pathlib import Path
from datetime import datetime
from typing import Optional, List, Dict, Any

DB_PATH = Path(__file__).parent / "contacts.db"


def get_db_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS contact_submissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            subject TEXT,
            message TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            ip_address TEXT
        )
        """
    )
    conn.commit()
    conn.close()


def save_contact_submission(
    name: str,
    email: str,
    message: str,
    subject: Optional[str] = None,
    ip_address: Optional[str] = None
) -> int:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT INTO contact_submissions (name, email, subject, message, created_at, ip_address)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            name,
            email,
            subject or "Portfolio Contact",
            message,
            datetime.utcnow().isoformat(),
            ip_address or "unknown"
        )
    )
    submission_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return submission_id


def get_all_submissions() -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM contact_submissions ORDER BY id DESC")
    rows = cursor.fetchall()
    submissions = [dict(row) for row in rows]
    conn.close()
    return submissions
