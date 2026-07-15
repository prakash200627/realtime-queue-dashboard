from app.extensions import db
from app.models.queue import Queue

class QueueService:
    @staticmethod
    def get_queues():
        return Queue.query.filter_by(is_active=True).all()

    @staticmethod
    def create_queue(name):
        queue = Queue(name=name)
        db.session.add(queue)
        db.session.commit()
        return queue
