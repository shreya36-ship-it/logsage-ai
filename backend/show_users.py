"""
Diagnostic: lists every user in the database with their email and role,
so we can see exactly what's stored (not what we assume is stored).
Usage: python show_users.py
"""
import sqlite3
import os

db_path = "logsage.db"

if not os.path.exists(db_path):
    print(f"ERROR: '{db_path}' not found in this folder ({os.getcwd()}).")
    print("Make sure you're running this from inside the 'backend' folder.")
    raise SystemExit(1)

conn = sqlite3.connect(db_path)
try:
    rows = conn.execute("SELECT id, email, role, is_active, created_at FROM users").fetchall()
except sqlite3.OperationalError as e:
    print(f"ERROR querying users table: {e}")
    raise SystemExit(1)

if not rows:
    print("No users found in the database at all.")
else:
    print(f"Found {len(rows)} user(s):\n")
    for uid, email, role, is_active, created_at in rows:
        print(f"  email: {email}")
        print(f"  role:  {role}")
        print(f"  active: {bool(is_active)}")
        print(f"  id: {uid}")
        print(f"  created: {created_at}")
        print("-" * 40)

conn.close()
