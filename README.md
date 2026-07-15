# Realtime Queue Dashboard
Queue token tracker with real-time socket sync.

## Local Access
- **Frontend App:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5000](http://localhost:5000)


## Tech Stack
- Backend: Python Flask, Flask-SocketIO
- Database: SQLite (Development), PostgreSQL (Production)
- Frontend: React

## Getting Started

### Backend
```bash
cd backend
cp .env.example .env
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python run.py
```

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Environment Variables

### Backend
| Variable | Description | Example |
|---|---|---|
| DATABASE_URL | DB connection string | sqlite:///realtime_queue.db |
| ALLOWED_ORIGINS | CORS allowed origins | http://localhost:5173 |

### Frontend
| Variable | Description | Example |
|---|---|---|
| VITE_API_BASE | API Base URL | http://localhost:5000/api |
| VITE_SOCKET_URL | WebSockets URL | http://localhost:5000 |

## API Endpoints
| Method | Route | Description | Auth |
|---|---|---|---|
| GET | /health | Health check | No |
| GET | /health/ws | WebSocket health | No |
| POST | /api/auth/login | Login | No |
