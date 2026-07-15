

BASE_URL = 'http://localhost:5000' # Flask port configured to 5000.
# frontend connects to http://localhost:5000 in OperatorDashboard.jsx via api client

from app import create_app
from app.extensions import db
from app.models.counter import Counter

app = create_app()

with app.app_context():
    print("Trying to create a counter and assign ticket...")
    try:
        from app.services.ai_queue_agent import ai_agent
        from app.models.ticket import Ticket
        
        # 1. Create counter
        counter = Counter(name="Debug Counter With Ticket", avg_service_time=1.0)
        db.session.add(counter)
        db.session.commit()
        print(f"Counter created: {counter.id}")
        
        # 2. Create ticket
        ticket = Ticket(
            token_number="T-DEBUG-1",
            queue_id=1, # Assuming queue 1 exists
            status='WAITING'
        )
        db.session.add(ticket)
        db.session.commit()
        print(f"Ticket created: {ticket.id}")
        
        # 3. Assign ticket to counter
        ticket.counter_id = counter.id
        ticket.status = 'ASSIGNED'
        db.session.commit()
        print(f"Ticket assigned to counter {counter.id}")
        
        # 4. Delete counter
        print("Deleting counter...")
        
        # Logic from delete_counter route:
        active_tickets = Ticket.query.filter(
            Ticket.counter_id == counter.id,
            Ticket.status.in_(['ASSIGNED', 'IN_PROGRESS'])
        ).all()
        
        for t in active_tickets:
            t.counter_id = None
            t.status = 'WAITING'
            t.assigned_at = None
        
        Ticket.query.filter_by(counter_id=counter.id).update({'counter_id': None})
        
        db.session.delete(counter)
        db.session.commit()
        print("Counter deleted.")
        
        # 5. Check ticket status
        refreshed_ticket = Ticket.query.get(ticket.id)
        print(f"Ticket status after delete: {refreshed_ticket.status}")
        print(f"Ticket counter_id: {refreshed_ticket.counter_id}")
        
        # 6. Clean up ticket
        db.session.delete(refreshed_ticket)
        db.session.commit()
        print("Ticket cleaned up.")

    except Exception as e:
        print(f"ERROR CAUGHT: {e}")
        import traceback
        traceback.print_exc()
