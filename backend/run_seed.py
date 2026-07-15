
import sys
import os
sys.path.append(os.getcwd())
from app import create_app, db
from app.seed_data import seed_all, ensure_admin_user

app = create_app()
with app.app_context():
    try:
        print("Starting database seed...")
        ensure_admin_user(db)
        seed_all(db)
        print("Database seeded successfully.")
    except Exception as e:
        print(f"Error seeding database: {e}")
