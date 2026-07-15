from flask import Blueprint, jsonify
from datetime import datetime
from app.extensions import db, socketio
from sqlalchemy.sql import text
from prometheus_client import CONTENT_TYPE_LATEST, generate_latest

health_routes = Blueprint('health', __name__)

@health_routes.route('/health', methods=['GET'])
def health_check():
    db_status = "ok"
    try:
        db.session.execute(text("SELECT 1"))
    except Exception as e:
        db_status = "offline"
        from flask import current_app
        current_app.logger.error(f"Database check failed: {e}")
        
    return jsonify({
        "status": "ok",
        "service": "realtime-queue-dashboard",
        "version": "1.0.0",
        "timestamp": datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"),
        "details": {
            "database": db_status
        }
    }), 200

@health_routes.route('/health/ws', methods=['GET'])
def ws_health():
    # Attempt to read active connections if available, otherwise just report OK
    active_connections = len(socketio.server.eio.sockets) if socketio.server and hasattr(socketio.server, 'eio') else 0
    return jsonify({
        "status": "ok",
        "active_connections": active_connections
    }), 200

@health_routes.route('/metrics', methods=['GET'])
def metrics():
    return generate_latest(), 200, {"Content-Type": CONTENT_TYPE_LATEST}
