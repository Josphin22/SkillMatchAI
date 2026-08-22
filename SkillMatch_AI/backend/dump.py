import sqlite3
import sys

conn = sqlite3.connect('skillmatch.db')
cursor = conn.cursor()
cursor.execute("SELECT * FROM candidates;")
candidates = cursor.fetchall()
print("candidates:", candidates)

cursor.execute("SELECT * FROM recruiters;")
recruiters = cursor.fetchall()
print("recruiters:", recruiters)
