from app import create_app
from app.models.queue import Queue
from app.schemas.queue_schema import queues_schema

app = create_app()

with app.app_context():
    queues = Queue.query.all()
    result = queues_schema.dump(queues)
    import json
    print(json.dumps(result, indent=2))
