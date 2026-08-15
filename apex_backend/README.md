# Apex Financial Wealth — Python Backend

FastAPI backend service powering the Apex Financial Wealth vehicle pool and daily earnings platform.

## Getting Started

### 1. Create Virtual Environment & Install Dependencies
```bash
cd apex_backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 2. Run the Development Server
```bash
uvicorn main:app --reload --port 8000
```

Interactive OpenAPI documentation is available at `http://localhost:8000/docs`.
