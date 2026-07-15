from app.extensions import ma
from app.models.queue import Queue
from app.models.ticket import Ticket
from marshmallow import fields

class QueueSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = Queue
        load_instance = True

    tickets_waiting = fields.Method("get_waiting_count")
    now_serving = fields.Method("get_now_serving")

    def get_waiting_count(self, obj):
        return Ticket.query.filter_by(queue_id=obj.id, status='WAITING').count()

    def get_now_serving(self, obj):
        ticket = Ticket.query.filter_by(queue_id=obj.id, status='IN_PROGRESS').first()
        return ticket.token_number if ticket else None

queue_schema = QueueSchema()
queues_schema = QueueSchema(many=True)
