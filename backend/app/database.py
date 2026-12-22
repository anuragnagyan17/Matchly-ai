import socket

import dns.name
import dns.resolver
import redis.asyncio as redis
from motor.motor_asyncio import AsyncIOMotorClient

from app.config import settings

# macOS hostnames with non-ASCII characters (e.g. curly apostrophe) cause dnspython's
# default resolver initialization to fail with IDNAException when resolving mongodb+srv://.
try:
    dns.resolver.get_default_resolver()
except dns.name.IDNAException:
    _orig_gethostname = socket.gethostname
    socket.gethostname = lambda: "localhost"
    try:
        dns.resolver.reset_default_resolver()
    finally:
        socket.gethostname = _orig_gethostname

mongo_client = AsyncIOMotorClient(settings.MONGO_URI)
db = mongo_client[settings.MONGO_DB_NAME]
matches_collection = db["matches"]
users_collection = db["users"]
contact_queries_collection = db["contact_queries"]

redis_client = (
    redis.from_url(settings.REDIS_URL, decode_responses=True)
    if settings.REDIS_URL and settings.REDIS_URL.startswith(("redis://", "rediss://", "unix://"))
    else None
)
