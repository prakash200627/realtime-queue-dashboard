from datetime import datetime
import logging
from app.extensions import db, socketio
from app.models.ticket import Ticket
from app.models.counter import Counter
from app.models.queue import Queue
from app.schemas.ticket_schema import ticket_schema

logger = logging.getLogger("flask.app")

class QueueAIAgent:
    def __init__(self):
        pass

    def get_counter_load(self, counter_id):
        """Calculate current load (tickets assigned but not completed)"""
        return Ticket.query.filter_by(
            counter_id=counter_id,
        ).filter(Ticket.status.in_(['ASSIGNED', 'IN_PROGRESS'])).count()

    def calculate_score(self, counter):
        """
        Score = avg_service_time + current_load
        Lower score is better.
        """
        load = self.get_counter_load(counter.id)
        # Weight load higher to prevent stacking
        return counter.avg_service_time + (load * counter.avg_service_time)

    def find_best_counter(self, ticket):
        """Find best available counter for a ticket"""
        counters = Counter.query.filter_by(is_available=True).all()
        if not counters:
            return None

        best_counter = None
        best_score = float('inf')

        for counter in counters:
            score = self.calculate_score(counter)
            logger.debug("Counter score calculated", extra={"counter_id": counter.id, "score": score})
            if score < best_score:
                best_score = score
                best_counter = counter
        
        if best_counter:
             logger.debug("Best counter found", extra={"counter_id": best_counter.id})
        else:
             logger.debug("No best counter found")

        return best_counter

    def assign_ticket(self, ticket):
        """Assign ticket to best counter"""
        best_counter = self.find_best_counter(ticket)
        if best_counter:
            ticket.counter_id = best_counter.id
            ticket.status = 'ASSIGNED'
            ticket.assigned_at = datetime.utcnow()
            best_counter.is_available = False
            db.session.commit()
            
            db.session.refresh(ticket)
            
            socketio.emit('ticket_update', ticket_schema.dump(ticket))
            socketio.emit('counter_update', {'id': best_counter.id, 'is_available': False})
            
            return best_counter
        return None

    def process_queue(self):
        """
        Check for WAITING tickets and try to assign them.
        Triggers on: New ticket, Counter free.
        """
        logger.info("Processing queue in AI Agent")
        try:
            waiting_tickets = Ticket.query.filter_by(status='WAITING').order_by(
                Ticket.priority.desc(), 
                Ticket.created_at.asc()
            ).all()
            
            logger.info("Found waiting tickets", extra={"count": len(waiting_tickets)})

            for ticket in waiting_tickets:
                counter = self.assign_ticket(ticket)
                if not counter:
                    logger.info("No counter available for ticket", extra={"token_number": ticket.token_number})
                    break 
                logger.info("Assigned ticket to counter", extra={"token_number": ticket.token_number, "counter_id": counter.id})
        except Exception as e:
            logger.error(f"Failed to process queue: {e}", exc_info=True)

    def predict_wait_time(self, ticket):
        """
        wait_time = (number_of_people_ahead * avg_service_time)
        """
        people_ahead = Ticket.query.filter(
            Ticket.status.in_(['WAITING', 'ASSIGNED']),
            Ticket.created_at < ticket.created_at
        ).count()
        
        counters = Counter.query.all()
        if not counters:
            avg_time = 5.0
        else:
            total_time = sum(c.avg_service_time for c in counters)
            avg_time = total_time / len(counters)
            
        return people_ahead * avg_time

ai_agent = QueueAIAgent()
