
"""
Seed demo data for the queue system using SQLAlchemy
"""
from datetime import datetime
from app.models import User, Queue, Counter, Ticket
from app.extensions import db, bcrypt

def _hash_password(password):
    """Hash password using flask-bcrypt"""
    return bcrypt.generate_password_hash(password).decode('utf-8')

def ensure_admin_user(db):
    """Ensure default admin user exists"""
    admin_email = 'admin@example.com'
    admin = User.query.filter_by(email=admin_email).first()
    
    if not admin:
        password_hash = _hash_password('admin123')
        admin = User(
            name='Admin User',
            email=admin_email,
            password_hash=password_hash,
            role='admin'
        )
        db.session.add(admin)
        db.session.commit()
        print('Created admin user')
    else:
        print('Admin user already exists')

def seed_all(db):
    """Seed demo queues and counters"""
    
    print('Seeding demo data...')
    
    # Create demo users
    password_hash = _hash_password('operator123')
    operator = User.query.filter_by(email='operator@example.com').first()
    if not operator:
        operator = User(
            name='Operator User',
            email='operator@example.com',
            password_hash=password_hash,
            role='operator'
        )
        db.session.add(operator)
        print('Created operator user')
    
    password_hash = _hash_password('user123')
    user = User.query.filter_by(email='user@example.com').first()
    if not user:
        user = User(
            name='Regular User',
            email='user@example.com',
            password_hash=password_hash,
            role='customer'
        )
        db.session.add(user)
        print('Created regular user')
    
    db.session.commit()
    
    # Create queues (formerly services)
    if Queue.query.count() == 0:
        queues_data = [
            {'name': 'General Inquiry'},
            {'name': 'Billing & Payments'},
            {'name': 'Technical Support'},
            {'name': 'New Accounts'}
        ]
        
        queues = []
        for q_data in queues_data:
            queue = Queue(**q_data)
            db.session.add(queue)
            queues.append(queue)
        
        db.session.commit()
        print('Created queues')
    else:
        print('Queues already exist')

    # Create counters
    if Counter.query.count() == 0:
        counters_data = [
            {'name': 'Front Desk'},
            {'name': 'Billing Desk'},
            {'name': 'Support Desk'},
            {'name': 'Express Counter'}
        ]
        
        for c_data in counters_data:
            counter = Counter(**c_data)
            db.session.add(counter)
        
        db.session.commit()
        print('Created counters')
    else:
        print('Counters already exist')

    print('Demo data seeding completed')
