from app.extensions import ma
from app.models.counter import Counter
from marshmallow import fields

class CounterSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = Counter
        load_instance = True

counter_schema = CounterSchema()
counters_schema = CounterSchema(many=True)
