import sqlite3
import os

os.makedirs("resumes", exist_ok=True)

conn = sqlite3.connect("skillmatch.db", check_same_thread=False)
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS candidates(
id INTEGER PRIMARY KEY AUTOINCREMENT,
name TEXT,
email TEXT,
skills TEXT,
resume_path TEXT,
match_score REAL
)
""")

conn.commit()
