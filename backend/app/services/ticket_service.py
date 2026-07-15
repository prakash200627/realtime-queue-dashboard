from datetime import datetime
from app.extensions import db, socketio
from app.models.ticket import Ticket
from app.schemas import ticket_schema
from app.services.ai_queue_agent import ai_agent

class TicketService:
    @staticmethod
    def create_ticket(queue_id, user_id, priority="NORMAL"):
        count = Ticket.query.count()
        token_number = f"T-{100 + count + 1}"
        
        ticket = Ticket(
            token_number=token_number,
            queue_id=queue_id,
            user_id=user_id,
            priority=priority
        )
        
        db.session.add(ticket)
        db.session.commit()
        
        ai_agent.process_queue()
        socketio.emit('queue_update', {'queue_id': ticket.queue_id})
        
        return ticket

    @staticmethod
    def get_my_ticket(user_id):
        return Ticket.query.filter_by(user_id=user_id).filter(
            Ticket.status.in_(['WAITING', 'ASSIGNED', 'IN_PROGRESS'])
        ).order_by(Ticket.created_at.desc()).first()

    @staticmethod
    def update_ticket_status(ticket_id, status):
        ticket = Ticket.query.get(ticket_id)
        if not ticket:
            return None, "Ticket not found"
            
        ticket.status = status
        if status == 'COMPLETED':
            ticket.completed_at = datetime.utcnow()
            if ticket.counter:
                ticket.counter.is_available = True
                
        db.session.commit()
        db.session.refresh(ticket)
        
        socketio.emit('ticket_update', ticket_schema.dump(ticket))
        
        if status == 'COMPLETED':
            ai_agent.process_queue()
            
        return ticket, None

    @staticmethod
    def get_active_ticket(counter_id):
        return Ticket.query.filter_by(counter_id=counter_id).filter(
            Ticket.status.in_(['ASSIGNED', 'IN_PROGRESS'])
        ).first()
