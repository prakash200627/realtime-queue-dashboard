from functools import wraps
from flask_jwt_extended import get_jwt
from flask import jsonify

def role_required(role):
    """
    Decorator to restrict route execution to specific user roles or admins.
    """
    def wrapper(fn):
        @wraps(fn)
        def decorator(*args, **kwargs):
            try:
                claims = get_jwt()
            except Exception:
                return jsonify(error="Unauthorized: Token validation failed", status=401), 401
                
            if claims.get('role') != role and claims.get('role') != 'admin':
                return jsonify(error="Forbidden: Admins or specific role only!", status=403), 403
            return fn(*args, **kwargs)
        return decorator
    return wrapper
