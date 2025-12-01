# SNS Automation Backend

Python FastAPI backend for the SNS Management Support Tool.

## Requirements

- Python 3.11.9
- pip

## Setup

### 1. Create virtual environment

```bash
cd backend
python -m venv venv

# Windows
.\venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Create .env file

Create a `.env` file in the `backend` directory with your credentials:

```env
# Server Configuration
HOST=0.0.0.0
PORT=8000
DEBUG=true

# X (Twitter) API Credentials
X_API_KEY=UiDI4P4EDD3IALP2hvBUrV97J
X_API_KEY_SECRET=xOe7AngCkVKoxyZaBInXr0yCGAaBWRG5A6t47WBntoLQDwbcGP
X_ACCESS_TOKEN=1866343771874725888-4gstPbJsTqUPcEJfRHRZruaCiAQILe
X_ACCESS_TOKEN_SECRET=maKJVs8dMcODpsbCgB1YylSjX3UHV3Q1mRU7FABVbxXxj
X_BEARER_TOKEN=AAAAAAAAAAAAAAAAAAAAAAuy5QEAAAAAhfjb9%2F1Rhxm2ih%2BllQ6G1bwRRLc%3D0YewzsNYtST6YByVnfOt03ZYKZgCnBgcd8CcrC3Lve6D5PWajZ

# X Account
X_USERNAME=shelessV

# CORS
FRONTEND_URL=http://localhost:5173
```

### 4. Run the server

```bash
python run.py
```

Or with uvicorn directly:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## API Endpoints

### Health Check

- `GET /` - Root endpoint
- `GET /health` - Health check

### X Analytics

- `GET /api/v1/analytics/x/analyze?period={period}` - Fetch X analytics data
  - `period`: `2hours`, `1day`, or `1week`
- `POST /api/v1/analytics/x/improvements` - Generate AI improvement suggestions
- `GET /api/v1/analytics/x/status` - Check X API connection status

## API Documentation

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application
│   ├── api/
│   │   ├── __init__.py
│   │   └── v1/
│   │       ├── __init__.py
│   │       ├── router.py    # API router
│   │       └── analytics.py # Analytics endpoints
│   ├── core/
│   │   ├── __init__.py
│   │   └── config.py        # Settings configuration
│   ├── schemas/
│   │   ├── __init__.py
│   │   └── x_analytics.py   # Pydantic models
│   └── services/
│       ├── __init__.py
│       ├── x_api_service.py       # X API integration
│       └── improvement_service.py # AI suggestions
├── requirements.txt
├── run.py
├── README.md
└── .env                     # Environment variables (create manually)
```

