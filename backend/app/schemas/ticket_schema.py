from app.extensions import ma
from app.models.ticket import Ticket
from app.schemas.user_schema import UserSchema
from app.schemas.queue_schema import QueueSchema
from app.schemas.counter_schema import CounterSchema
from marshmallow import fields

class TicketSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = Ticket
        load_instance = True
        include_fk = True

    user = fields.Nested(UserSchema, only=('id', 'name', 'email'))
    queue = fields.Nested(QueueSchema, only=('id', 'name'))
    counter = fields.Nested(CounterSchema, only=('id', 'name'))
    wait_time = fields.Method("get_wait_time")

    def get_wait_time(self, obj):
        # Initial estimate, can be updated by AI prediction
        return 0 

ticket_schema = TicketSchema()
tickets_schema = TicketSchema(many=True)
