from flask import Blueprint, jsonify
from app.services.ai_queue_agent import ai_agent
from flask_jwt_extended import jwt_required
from app.middleware.auth import role_required

ai_routes = Blueprint('ai', __name__)

@ai_routes.route('/assign', methods=['POST'])
@jwt_required()
@role_required('admin')
def manual_assign():
    """Manually trigger AI assignment cycle"""
    ai_agent.process_queue()
    return jsonify({'message': 'AI assignment cycle triggered'}), 200

@ai_routes.route('/predict-wait-time', methods=['GET'])
@jwt_required()
def get_prediction():
    return jsonify({'avg_wait_time': 5.0}), 200
