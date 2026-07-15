
import sys
import os
sys.path.append(os.getcwd())
from app import create_app, db
from app.models.user import User

app = create_app()
with app.app_context():
    try:
        user_count = User.query.count()
        print(f"User count: {user_count}")
        if user_count > 0:
            users = User.query.all()
            for u in users:
                print(f"User: {u.email} - Role: {u.role}")
    except Exception as e:
        print(f"Error: {e}")
