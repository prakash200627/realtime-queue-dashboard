from datetime import datetime
from app.extensions import db

class Ticket(db.Model):
    __tablename__ = 'tickets'

    id = db.Column(db.Integer, primary_key=True)
    token_number = db.Column(db.String(20), unique=True, nullable=False, index=True)
    status = db.Column(db.String(20), default='WAITING', index=True) # WAITING, ASSIGNED, IN_PROGRESS, COMPLETED
    priority = db.Column(db.String(10), default='NORMAL', index=True) # NORMAL, VIP
    
    queue_id = db.Column(db.Integer, db.ForeignKey('queues.id'), nullable=False, index=True)
    counter_id = db.Column(db.Integer, db.ForeignKey('counters.id'), nullable=True, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True, index=True)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    assigned_at = db.Column(db.DateTime, nullable=True)
    completed_at = db.Column(db.DateTime, nullable=True)

    # Relationships
    queue = db.relationship('Queue', back_populates='tickets')
    counter = db.relationship('Counter', back_populates='tickets')
    user = db.relationship('User', backref='tickets')

    def __repr__(self):
        return f'<Ticket {self.token_number} - {self.status}>'
