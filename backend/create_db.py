from dotenv import load_dotenv
import os
import mysql.connector
import re

load_dotenv()
url = os.environ["DATABASE_URL"]

# Parse DATABASE_URL: mysql+mysqlconnector://user:pw@host:port/db
m = re.match(r'mysql\+mysqlconnector://(?P<user>[^:]+):(?P<pw>[^@]+)@(?P<host>[^:]+):(?P<port>\d+)/(?P<db>.+)', url)
if not m:
    raise SystemExit(f"DATABASE_URL not in expected format: {url}")

user = m.group('user')
pw = m.group('pw')
host = m.group('host')
port = int(m.group('port'))
db = m.group('db')

print(f"Connecting to {host}:{port} as {user} to create database '{db}'...")

try:
    conn = mysql.connector.connect(
        host=host,
        user=user,
        password=pw,
        port=port,
        ssl_ca=os.path.join(os.path.dirname(__file__), "global-bundle.pem"),
        ssl_verify_cert=False
    )
    cursor = conn.cursor()
    cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{db}`;")
    conn.commit()
    cursor.close()
    conn.close()
    print(f"✓ Database '{db}' created (or already existed).")
except mysql.connector.Error as e:
    print(f"✗ Error: {e}")
    raise
