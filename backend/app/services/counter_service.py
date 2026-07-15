from app.extensions import db, socketio
from app.models.counter import Counter
from app.models.ticket import Ticket
from app.schemas import counter_schema

class CounterService:
    @staticmethod
    def get_counters():
        return Counter.query.all()

    @staticmethod
    def create_counter(name, avg_service_time=1.0):
        counter = Counter(name=name, avg_service_time=avg_service_time)
        db.session.add(counter)
        db.session.commit()
        
        socketio.emit('counter_update', counter_schema.dump(counter))
        
        from app.services.ai_queue_agent import ai_agent
        ai_agent.process_queue()
        
        return counter

    @staticmethod
    def delete_counter(counter_id):
        counter = Counter.query.get(counter_id)
        if not counter:
            return False, "Counter not found"
            
        # Identify active tickets to reset to WAITING
        active_tickets = Ticket.query.filter(
            Ticket.counter_id == counter_id,
            Ticket.status.in_(['ASSIGNED', 'IN_PROGRESS'])
        ).all()
        
        for ticket in active_tickets:
            ticket.counter_id = None
            ticket.status = 'WAITING'
            ticket.assigned_at = None
            
        # For completed tickets, just unlink
        Ticket.query.filter_by(counter_id=counter_id).update({'counter_id': None})
        
        db.session.delete(counter)
        db.session.commit()
        
        socketio.emit('counter_deleted', {'id': counter_id})
        
        from app.services.ai_queue_agent import ai_agent
        ai_agent.process_queue()
        
        return True, None
