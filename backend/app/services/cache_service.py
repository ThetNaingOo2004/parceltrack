
import json
import logging
from uuid import UUID

from redis.exceptions import RedisError

from app.core.config import settings
from app.core.redis import redis_client

logger = logging.getLogger(__name__)


def get_parcel_cache(parcel_id: UUID):
    key = f"parcel:{parcel_id}"

    try:
        cached = redis_client.get(key)

        if cached:
            return json.loads(cached)

    except (RedisError, ValueError):
        logger.exception("Failed to read parcel cache")

    return None


def set_parcel_cache(parcel_id: UUID, parcel_data: dict):
    key = f"parcel:{parcel_id}"

    try:
        redis_client.setex(
            key,
            settings.CACHE_TTL,
            json.dumps(parcel_data),
        )

    except RedisError:
        logger.exception("Failed to write parcel cache")


def invalidate_parcel_cache(parcel_id: UUID):
    key = f"parcel:{parcel_id}"

    try:
        redis_client.delete(key)

    except RedisError:
        logger.exception("Failed to invalidate parcel cache")
