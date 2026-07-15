from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager
from flask_socketio import SocketIO
from flask_marshmallow import Marshmallow
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from prometheus_client import Counter, Gauge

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

# Process-level observability only; this does not affect request handling or business logic.
http_requests_total = Counter(
    "http_requests_total", "HTTP requests served", ["method", "endpoint", "status"]
)
websocket_connections = Gauge(
    "websocket_connections", "Active Socket.IO connections"
)
