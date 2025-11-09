# Honest Home Backend

FastAPI backend for analyzing real estate listings.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Install ChromeDriver for Selenium (if using Selenium fallback):
```bash
# Option 1: Install webdriver-manager (recommended)
pip install webdriver-manager

# Option 2: Download ChromeDriver manually from https://chromedriver.chromium.org/
# Make sure Chrome browser is installed
```

3. Create `.env` file from `.env.example` and add your Claude API key:
```bash
cp .env.example .env
# Edit .env and add your CLAUDE_API_KEY
```

4. Run the server:
```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`

