from flask import Blueprint, request, jsonify
from app.services.queue_service import QueueService
from app.schemas.queue import QueueCreateSchema
from app.schemas import validate_schema, queues_schema, queue_schema
from flask_jwt_extended import jwt_required
from app.middleware.auth import role_required

queue_routes = Blueprint('queues', __name__)

@queue_routes.route('', methods=['GET'])
def get_queues():
    queues = QueueService.get_queues()
    return jsonify(queues_schema.dump(queues)), 200

@queue_routes.route('', methods=['POST'])
@jwt_required()
@role_required('admin')
@validate_schema(QueueCreateSchema)
def create_queue():
    data = request.validated_data
    queue = QueueService.create_queue(name=data["name"])
    return jsonify(queue_schema.dump(queue)), 201
