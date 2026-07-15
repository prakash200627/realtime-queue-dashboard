from app.extensions import db
from app.models.user import User
from flask_jwt_extended import create_access_token
from app.schemas import user_schema

class AuthService:
    @staticmethod
    def register_user(name, email, password, role="customer"):
        if User.query.filter_by(email=email).first():
            return None, "Email already exists"
            
        user = User(name=name, email=email, role=role)
        user.set_password(password)
        
        db.session.add(user)
        db.session.commit()
        
        token = create_access_token(identity=str(user.id), additional_claims={'role': user.role, 'name': user.name})
        return {
            "token": token,
            "user": user_schema.dump(user)
        }, None

    @staticmethod
    def login_user(email, password):
        user = User.query.filter_by(email=email).first()
        if not user or not user.check_password(password):
            return None, "Invalid credentials"
            
        token = create_access_token(identity=str(user.id), additional_claims={'role': user.role, 'name': user.name})
        return {
            "token": token,
            "user": user_schema.dump(user)
        }, None
