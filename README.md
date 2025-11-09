# Honest Home - Real Estate Listing Analyzer

A web application that analyzes Zillow listings to provide price fairness scores and seller motivation insights, helping homebuyers make informed decisions.

## Project Structure

```
honest-home/
├── frontend/          # React + TypeScript + Vite
├── backend/           # FastAPI + Python
└── README.md
```

## Getting Started

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Install Playwright browsers:
```bash
playwright install chromium
```

5. Create `.env` file:
```bash
cp .env.example .env
# Edit .env and add your CLAUDE_API_KEY
```

6. Run the server:
```bash
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (optional, defaults to localhost:8000):
```bash
cp .env.example .env
```

4. Run the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Current Status

✅ Project structure created
✅ Backend: FastAPI app with CORS, models, basic endpoint
✅ Frontend: React + TypeScript + Vite with Tailwind CSS
✅ Frontend components: UrlInput, PriceFairnessCard, SellerMotivationCard, AISummary, ComparablesTable

🚧 Next Steps:
- Implement Zillow scraper
- Implement price fairness calculation
- Implement seller motivation calculation
- Integrate Claude API
- Connect everything together

## Development Notes

- Backend API runs on port 8000
- Frontend runs on port 5173
- CORS is configured to allow frontend to communicate with backend
- All TypeScript types match Pydantic models for consistency


