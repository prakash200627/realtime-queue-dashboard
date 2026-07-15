from marshmallow import Schema, fields, validate, EXCLUDE

class RegisterSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    name = fields.Str(
        required=True,
        validate=validate.Length(min=1, max=100),
        error_messages={"required": "name is required"}
    )
    email = fields.Email(
        required=True,
        validate=validate.Length(max=120),
        error_messages={"required": "email is required"}
    )
    password = fields.Str(
        required=True,
        validate=validate.Length(min=6, max=255),
        error_messages={"required": "password is required"}
    )
    role = fields.Str(
        validate=validate.OneOf(["customer", "operator", "admin"]),
        load_default="customer"
    )

class LoginSchema(Schema):
    class Meta:
        unknown = EXCLUDE

    email = fields.Email(
        required=True,
        error_messages={"required": "email is required"}
    )
    password = fields.Str(
        required=True,
        error_messages={"required": "password is required"}
    )
