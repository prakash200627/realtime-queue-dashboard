from flask import Blueprint, request, jsonify
from app.services.ticket_service import TicketService
from app.schemas.ticket import TicketCreateSchema, TicketStatusUpdateSchema
from app.schemas import validate_schema, ticket_schema
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.middleware.auth import role_required
from app.services.ai_queue_agent import ai_agent

ticket_routes = Blueprint('tickets', __name__)

@ticket_routes.route('', methods=['POST'])
@jwt_required()
@role_required('customer')
@validate_schema(TicketCreateSchema)
def create_ticket():
    data = request.validated_data
    user_id = get_jwt_identity()
    ticket = TicketService.create_ticket(
        queue_id=data["queue_id"],
        user_id=int(user_id),
        priority=data.get("priority", "NORMAL")
    )
    return jsonify(ticket_schema.dump(ticket)), 201

@ticket_routes.route('/me', methods=['GET'])
@jwt_required()
def get_my_ticket():
    user_id = get_jwt_identity()
    ticket = TicketService.get_my_ticket(int(user_id))
    if not ticket:
        return jsonify({'message': 'No active ticket'}), 404
        
    result = ticket_schema.dump(ticket)
    if ticket.status == 'WAITING':
        result['predicted_wait_time'] = ai_agent.predict_wait_time(ticket)
        
    return jsonify(result), 200

@ticket_routes.route('/<int:ticket_id>/status', methods=['PATCH'])
@jwt_required()
@role_required('operator')
@validate_schema(TicketStatusUpdateSchema)
def update_ticket_status(ticket_id):
    data = request.validated_data
    ticket, error = TicketService.update_ticket_status(ticket_id, data["status"])
    if error:
        return jsonify({"error": error}), 404
    return jsonify(ticket_schema.dump(ticket)), 200

@ticket_routes.route('/active', methods=['GET'])
@jwt_required()
@role_required('operator')
def get_active_ticket():
    counter_id = request.args.get('counter_id')
    if not counter_id:
        return jsonify({'error': 'Counter ID required'}), 400
        
    ticket = TicketService.get_active_ticket(int(counter_id))
    if not ticket:
        return jsonify(None), 200
        
    return jsonify(ticket_schema.dump(ticket)), 200
