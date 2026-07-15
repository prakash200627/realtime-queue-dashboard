from flask import Blueprint, request, jsonify
from app.services.counter_service import CounterService
from app.schemas.counter import CounterCreateSchema
from app.schemas import validate_schema, counters_schema, counter_schema
from flask_jwt_extended import jwt_required
from app.middleware.auth import role_required

counter_routes = Blueprint('counters', __name__)

@counter_routes.route('', methods=['GET'])
def get_counters():
    counters = CounterService.get_counters()
    return jsonify(counters_schema.dump(counters)), 200

@counter_routes.route('', methods=['POST'])
@jwt_required()
@role_required('admin')
@validate_schema(CounterCreateSchema)
def create_counter():
    data = request.validated_data
    counter = CounterService.create_counter(
        name=data["name"],
        avg_service_time=data.get("avg_service_time", 1.0)
    )
    return jsonify(counter_schema.dump(counter)), 201

@counter_routes.route('/<int:counter_id>', methods=['DELETE'])
@jwt_required()
@role_required('admin')
def delete_counter(counter_id):
    success, error = CounterService.delete_counter(counter_id)
    if not success:
        return jsonify({"error": error}), 404
    return jsonify({'message': 'Counter deleted successfully'}), 200
