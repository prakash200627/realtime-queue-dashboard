from app import create_app
from app.models.ticket import Ticket
from app.models.counter import Counter

app = create_app()

with app.app_context():
    ticket = Ticket.query.filter_by(token_number='T-101').first()
    if ticket:
        print(f"Ticket: {ticket.token_number}")
        print(f"Status: {ticket.status}")
        print(f"Counter ID: {ticket.counter_id}")
        if ticket.counter_id:
            counter = Counter.query.get(ticket.counter_id)
            print(f"Counter Name: {counter.name}")
        else:
            print("Counter: None")
    else:
        print("Ticket T-101 not found")
