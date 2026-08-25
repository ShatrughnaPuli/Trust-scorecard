"""
SQLite database management for Clickbait & Trust Scorecard.
Handles unique headline storage, upserts, retrieval, and deletion operations on history.db.
"""

import sqlite3
import os
from datetime import datetime
from typing import List, Dict, Any, Optional

DB_PATH = os.path.join(os.path.dirname(__file__), "history.db")


def get_db_connection() -> sqlite3.Connection:
    """Returns a connection to the SQLite database with row_factory set for dictionary access."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initializes the database and creates the scans table if it does not exist."""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS scans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            headline TEXT NOT NULL,
            clickbait_score REAL NOT NULL,
            status TEXT NOT NULL,
            trigger_words TEXT DEFAULT '',
            timestamp DATETIME NOT NULL
        )
    """)
    conn.commit()
    conn.close()
    print(f"Database initialized successfully at {DB_PATH}")


def save_scan(headline: str, clickbait_score: float, status: str, trigger_words: List[str]) -> int:
    """
    Saves a headline scan into the scans table.
    Ensures headlines remain UNIQUE:
    If headline already exists (case-insensitive check), updates its score, status,
    trigger words, and bumps its timestamp to the current time.
    Otherwise, inserts a new record.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    current_time = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    trigger_words_str = ", ".join(trigger_words) if trigger_words else ""
    cleaned_headline = headline.strip()
    
    # Check if this headline already exists
    cursor.execute("""
        SELECT id FROM scans WHERE LOWER(TRIM(headline)) = LOWER(?)
    """, (cleaned_headline,))
    existing = cursor.fetchone()
    
    if existing:
        scan_id = existing["id"]
        cursor.execute("""
            UPDATE scans
            SET headline = ?,
                clickbait_score = ?,
                status = ?,
                trigger_words = ?,
                timestamp = ?
            WHERE id = ?
        """, (cleaned_headline, round(clickbait_score, 2), status, trigger_words_str, current_time, scan_id))
    else:
        cursor.execute("""
            INSERT INTO scans (headline, clickbait_score, status, trigger_words, timestamp)
            VALUES (?, ?, ?, ?, ?)
        """, (cleaned_headline, round(clickbait_score, 2), status, trigger_words_str, current_time))
        scan_id = cursor.lastrowid
        
    conn.commit()
    conn.close()
    return scan_id


def get_recent_scans(limit: int = 10) -> List[Dict[str, Any]]:
    """Retrieves the last N unique scanned headlines from the database, ordered newest first."""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Order by timestamp DESC then id DESC
    cursor.execute("""
        SELECT id, headline, clickbait_score, status, trigger_words, timestamp
        FROM scans
        ORDER BY timestamp DESC, id DESC
        LIMIT ?
    """, (limit,))
    
    rows = cursor.fetchall()
    conn.close()
    
    results = []
    for row in rows:
        tw_str = row["trigger_words"] or ""
        tw_list = [w.strip() for w in tw_str.split(",") if w.strip()]
        results.append({
            "id": row["id"],
            "headline": row["headline"],
            "clickbait_score": row["clickbait_score"],
            "status": row["status"],
            "trigger_words": tw_list,
            "timestamp": row["timestamp"]
        })
    return results


def delete_scan(scan_id: int) -> bool:
    """Deletes a single scan by ID."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM scans WHERE id = ?", (scan_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted


def clear_history() -> int:
    """Clears all scan records from the database."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM scans")
    count = cursor.rowcount
    conn.commit()
    conn.close()
    return count


if __name__ == "__main__":
    init_db()
