"""
cloud.py – Database URI loader for Xenvue backend.

Reads the SQLAlchemy connection URI from the DATABASE_URL environment variable.
Set this in backend/.env (local) or the Render dashboard (production).

Example value:
  mysql+mysqlconnector://admin:PASSWORD@your-rds-endpoint.rds.amazonaws.com:3306/xenvuedb
"""
import os
from urllib.parse import quote


def _resolve_ssl_ca() -> str | None:
  """Return an SSL CA path to use for MySQL connections or None.

  Priority:
  1. `DB_SSL_CA` env var
  2. `MYSQL_SSL_CA` env var
  3. `SSL_CERT_FILE` env var
  4. `backend/global-bundle.pem` file if present next to this module
  """
  for k in ("DB_SSL_CA", "MYSQL_SSL_CA", "SSL_CERT_FILE"):
    v = os.environ.get(k)
    if v:
      return v

  # default local CA bundled for convenience (optional)
  default_ca = os.path.join(os.path.dirname(__file__), "global-bundle.pem")
  if os.path.exists(default_ca):
    return default_ca
  return None


DB_URI = os.environ.get("DATABASE_URL")

# If we have a CA file, append it to the URL so mysql-connector receives ssl_ca
_ssl_ca = _resolve_ssl_ca()
if DB_URI and _ssl_ca:
  # don't duplicate ssl params if already present
  lower = DB_URI.lower()
  if "ssl_ca=" not in lower and "ssl_verify_cert=" not in lower:
    sep = "&" if "?" in DB_URI else "?"
    # url-encode the path
    encoded = quote(_ssl_ca, safe="")
    # allow opting out of cert verification for local testing via env var
    skip_verify = os.environ.get("DB_SSL_SKIP_VERIFY", "").lower() in ("1", "true", "yes")
    verify_value = "false" if skip_verify else "true"
    DB_URI = f"{DB_URI}{sep}ssl_ca={encoded}&ssl_verify_cert={verify_value}"