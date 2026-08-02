"""
One-off helper: promotes a user to 'admin' so they can upload/delete logs.
Usage: python fix_role.py your.email@example.com

Note: this matches a fresh install of this project (role column stores the
lowercase value, e.g. 'admin', consistent with the API/JWT). If you're
patching an existing database that predates the enum storage fix in
app/models/*, the column may instead expect the uppercase enum name
(e.g. 'ADMIN') — run show_users.py first to check what's actually stored.
"""
import sqlite3
import sys

if len(sys.argv) != 2:
    print("Usage: python fix_role.py your.email@example.com")
    sys.exit(1)

email = sys.argv[1]
conn = sqlite3.connect("logsage.db")
cursor = conn.execute("UPDATE users SET role = 'admin' WHERE email = ?", (email,))
conn.commit()

if cursor.rowcount == 0:
    print(f"No user found with email '{email}'. Check it matches what you registered with.")
else:
    print(f"Updated {cursor.rowcount} user(s) to role 'admin'.")

conn.close()
