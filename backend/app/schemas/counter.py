from marshmallow import Schema, fields, validate, EXCLUDE

class CounterCreateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    name = fields.Str(
        required=True,
        validate=validate.Length(min=1, max=100),
        error_messages={"required": "name is required"}
    )
    avg_service_time = fields.Float(
        validate=validate.Range(min=0.1),
        load_default=1.0
    )
