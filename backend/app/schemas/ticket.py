from marshmallow import Schema, fields, validate, EXCLUDE

class TicketCreateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    queue_id = fields.Int(
        required=True,
        error_messages={"required": "queue_id is required"}
    )
    priority = fields.Str(
        validate=validate.OneOf(["NORMAL", "VIP"]),
        load_default="NORMAL"
    )

class TicketStatusUpdateSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    status = fields.Str(
        required=True,
        validate=validate.OneOf(["WAITING", "ASSIGNED", "IN_PROGRESS", "COMPLETED"]),
        error_messages={"required": "status is required"}
    )
