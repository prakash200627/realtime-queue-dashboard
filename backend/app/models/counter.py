from datetime import datetime
from app.extensions import db

class Counter(db.Model):
    __tablename__ = 'counters'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    is_available = db.Column(db.Boolean, default=True, index=True)
    avg_service_time = db.Column(db.Float, default=1.0) # minutes
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    tickets = db.relationship('Ticket', back_populates='counter', lazy='dynamic')

    def __repr__(self):
        return f'<Counter {self.name}>'
