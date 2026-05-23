from dotenv import load_dotenv
import os
load_dotenv()
# set skip verify for this check
os.environ['DB_SSL_SKIP_VERIFY'] = 'true'
import cloud
uri = cloud.DB_URI or ''
# redact password for safety
if '//' in uri and '@' in uri:
    pre, rest = uri.split('//', 1)
    userinfo, host = rest.split('@', 1)
    if ':' in userinfo:
        user, pwd = userinfo.split(':', 1)
        redacted = f"{pre}//{user}:<REDACTED>@{host}"
    else:
        redacted = uri
else:
    redacted = uri
print(redacted)
