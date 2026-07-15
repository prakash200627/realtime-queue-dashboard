from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager
from flask_socketio import SocketIO
from flask_marshmallow import Marshmallow
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from prometheus_client import Counter, Gauge, REGISTRY

db = SQLAlchemy()
migrate = Migrate()
bcrypt = Bcrypt()
jwt = JWTManager()
socketio = SocketIO()
ma = Marshmallow()

limiter = Limiter(
    key_func=get_remote_address,
    storage_uri="memory://"
)

# ---------------------------------------------------------------------------
# Prometheus metrics — declared at module scope so Python's import cache
# guarantees they are created exactly once per process, even when pytest
# calls create_app() multiple times (which would cause
# ValueError: Duplicated timeseries if metrics were inside create_app).
# ---------------------------------------------------------------------------
def _get_or_create_metric(metric_class, name, description, labelnames=()):
    """Return an existing collector by name, or create and register a new one.

    This makes metrics safe across repeated create_app() calls in tests
    (e.g. pytest fixtures) without touching the global registry directly.
    """
    collectors = list(REGISTRY._names_to_collectors.get(name, [None]))  # type: ignore[attr-defined]
    existing = collectors[0] if collectors else None
    if existing is not None:
        return existing
    if labelnames:
        return metric_class(name, description, list(labelnames))
    return metric_class(name, description)


# Process-level observability — does not affect request handling or business logic.
http_requests_total: Counter = _get_or_create_metric(
    Counter, "http_requests_total", "HTTP requests served", ["method", "endpoint", "status"]
)
websocket_connections: Gauge = _get_or_create_metric(
    Gauge, "websocket_connections_active", "Active Socket.IO connections"
)
