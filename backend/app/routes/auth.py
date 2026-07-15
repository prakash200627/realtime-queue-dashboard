from flask import Blueprint, request, jsonify
from app.services.auth_service import AuthService
from app.schemas.auth import RegisterSchema, LoginSchema
from app.schemas import validate_schema
from app.extensions import limiter
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.user import User
from app.models.ticket import Ticket
from app.extensions import db
from datetime import datetime

auth_routes = Blueprint('auth', __name__)

@auth_routes.route('/register', methods=['POST'])
@limiter.limit("5 per minute")
@validate_schema(RegisterSchema)
def register():
    data = request.validated_data
    result, error = AuthService.register_user(
        name=data["name"],
        email=data["email"],
        password=data["password"],
        role=data.get("role", "customer")
    )
    if error:
        return jsonify({"error": error}), 400
    return jsonify(result), 201

@auth_routes.route('/login', methods=['POST'])
@limiter.limit("5 per minute")
@validate_schema(LoginSchema)
def login():
    data = request.validated_data
    result, error = AuthService.login_user(
        email=data["email"],
        password=data["password"]
    )
    if error:
        return jsonify({"error": error}), 401
    return jsonify(result), 200

@auth_routes.route('/limits', methods=['GET'])
@jwt_required()
def get_user_limits():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
        
    today = datetime.utcnow().strftime('%Y-%m-%d')
    # Count tickets created today (rough count)
    today_tokens = Ticket.query.filter(
        Ticket.created_at >= datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    ).count()
    
    # We will return the standard mock structure to preserve existing UI compatibility
    limits = {
        'dailyTicketLimit': None,
        'perServiceLimit': None,
        'currentUsage': {
            'ticketsToday': today_tokens,
            'perService': []
        },
        'remaining': {
            'ticketsToday': None,
            'perService': {}
        }
    }
    return jsonify(limits), 200
