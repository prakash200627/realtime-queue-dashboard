import os
import time
import traceback
from flask import Flask, jsonify, g, request
from flask_cors import CORS
from config import Config
from werkzeug.exceptions import HTTPException
from flask_limiter.errors import RateLimitExceeded

from app.extensions import db, migrate, bcrypt, jwt, socketio, ma, limiter, http_requests_total, websocket_connections
from app.routes import auth_routes, counter_routes, queue_routes, ticket_routes, ai_routes, health_routes
from app.utils.logging import setup_logger

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # 1. Setup Structured JSON Logging
    setup_logger(app, app.config.get("LOG_LEVEL", "INFO"))

    # Log startup config (mask secrets)
    masked_config = {}
    for key, val in app.config.items():
        if any(sec in key.lower() for sec in ["secret", "key", "password"]):
            masked_config[key] = "*****"
        elif isinstance(val, (str, int, float, bool, type(None))):
            masked_config[key] = val
        else:
            masked_config[key] = str(val)
    app.logger.info("Initializing Realtime Queue Dashboard backend", extra={"config": masked_config})

    # 2. Setup CORS & WebSockets
    origins = [o.strip() for o in app.config["ALLOWED_ORIGINS"].split(",") if o.strip()]
    CORS(app, resources={r"/*": {"origins": origins}})

    # 3. Initialize Extensions
    db.init_app(app)
    migrate.init_app(app, db)
    bcrypt.init_app(app)
    jwt.init_app(app)
    socketio.init_app(
        app,
        cors_allowed_origins=origins,
        message_queue=app.config.get("SOCKETIO_MESSAGE_QUEUE")
    )

    @socketio.on('connect')
    def handle_connect():
        websocket_connections.inc()
        app.logger.info("WebSocket client connected", extra={"sid": request.sid})

    @socketio.on('disconnect')
    def handle_disconnect():
        websocket_connections.dec()
        app.logger.info("WebSocket client disconnected", extra={"sid": request.sid})
    ma.init_app(app)
    limiter.init_app(app)

    # Prometheus Metrics Setup
    # PrometheusMetrics must only be registered once per process; guard against
    # repeated calls from pytest fixtures that invoke create_app() multiple times.
    from prometheus_flask_exporter import PrometheusMetrics
    from prometheus_client import generate_latest, CONTENT_TYPE_LATEST
    from flask import Response
    if not app.extensions.get("prometheus_metrics_registered"):
        PrometheusMetrics(app, path=None)
        app.extensions["prometheus_metrics_registered"] = True

    @app.route('/metrics')
    def metrics_view():
        active_connections = len(socketio.server.eio.sockets) if socketio.server and hasattr(socketio.server, 'eio') else 0
        websocket_connections.set(active_connections)
        return Response(generate_latest(), mimetype=CONTENT_TYPE_LATEST)

    # 4. Request Timing Logging Middleware
    @app.before_request
    def start_timer():
        g.start_time = time.time()

    @app.after_request
    def log_request(response):
        if request.path != "/metrics":
            http_requests_total.labels(request.method, request.path, response.status_code).inc()
        if request.path == "/health":
            return response

        duration = time.time() - g.get("start_time", time.time())
        app.logger.info("Incoming request", extra={
            "method": request.method,
            "path": request.path,
            "status": response.status_code,
            "duration": f"{duration:.4f}s"
        })
        return response

    # 5. Global Error Handling
    @app.errorhandler(RateLimitExceeded)
    def handle_rate_limit(e):
        return jsonify({
            "error": "Rate limit exceeded. Max 5 requests per minute.",
            "status": 429
        }), 429

    @app.errorhandler(Exception)
    def handle_exception(e):
        if isinstance(e, HTTPException):
            status_code = e.code
            message = e.description
        else:
            status_code = 500
            message = "Internal Server Error"

        app.logger.error(f"Unhandled Exception: {str(e)}", extra={
            "traceback": traceback.format_exc(),
            "path": request.path,
            "method": request.method
        })

        return jsonify({
            "error": message,
            "status": status_code
        }), status_code

    # 6. Customize JWT Error Responses
    @jwt.unauthorized_loader
    def unauthorized_callback(err_str):
        return jsonify({
            "error": f"Unauthorized: {err_str}",
            "status": 401
        }), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(err_str):
        return jsonify({
            "error": f"Invalid token: {err_str}",
            "status": 401
        }), 401

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({
            "error": "Token has expired",
            "status": 401
        }), 401

    # 7. Register Blueprints
    app.register_blueprint(health_routes)
    app.register_blueprint(auth_routes, url_prefix='/api/auth')
    app.register_blueprint(queue_routes, url_prefix='/api/queues')
    app.register_blueprint(counter_routes, url_prefix='/api/counters')
    app.register_blueprint(ticket_routes, url_prefix='/api/tickets')
    app.register_blueprint(ai_routes, url_prefix='/api/ai')

    # 8. Create Tables for Dev / Testing envs
    if app.config.get("ENV") == "development" or app.config.get("TESTING"):
        with app.app_context():
            db.create_all()

    return app
