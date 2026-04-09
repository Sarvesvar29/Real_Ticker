# RealTicker – AI-Powered Stock Insights Platform

> Hackathon build for **Sorim.AI** | React + Flask + HuggingFace

---

## Architecture

```
RealTicker/
├── backend/
│   ├── app.py          # Flask API  (3 routes)
│   ├── mock_data.py    # Mock stock + history generator
│   └── requirements.txt
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── App.jsx / App.css
        ├── index.js / index.css
        └── components/
            ├── StockTable.jsx / StockTable.css
            ├── StockDetail.jsx / StockDetail.css
            └── AIAnalysis.jsx / AIAnalysis.css
```

```
Browser (React)
    │  GET /api/stocks/top10
    │  GET /api/stocks/:ticker/history
    │  POST /api/stocks/:ticker/analyze
    ▼
Flask Backend
    │  mock_data.py  (price simulation)
    │  HuggingFace Inference API  (optional, needs HF_TOKEN)
    ▼
HuggingFace  (mistralai/Mistral-7B-Instruct-v0.1)
```

---

## Setup

### 1 · Backend

```bash
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
# Mac / Linux
source venv/bin/activate

pip install -r requirements.txt
python app.py          # runs on http://localhost:5000
```

**Optional – enable real HuggingFace LLM:**

1. Create a free account at https://huggingface.co/
2. Generate an Access Token (Settings → Access Tokens)
3. Set the env variable before running:

```bash
# Windows CMD
set HF_TOKEN=hf_xxxxxxxxxxxxxxxxxx
# Mac / Linux
export HF_TOKEN=hf_xxxxxxxxxxxxxxxxxx

python app.py
```

Without the token the backend uses a built-in rule-based analysis so the app works out of the box.

### 2 · Frontend

```bash
cd frontend
npm install
npm start          # runs on http://localhost:3000
```

The `"proxy": "http://localhost:5000"` in `package.json` forwards all `/api/*` calls to Flask automatically.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/stocks/top10` | Returns top-10 stocks snapshot |
| GET    | `/api/stocks/:ticker/history` | 6-month daily OHLCV for a ticker |
| POST   | `/api/stocks/:ticker/analyze` | AI investment analysis |

---

## LLM Used

- **Model:** `mistralai/Mistral-7B-Instruct-v0.1`
- **Provider:** HuggingFace Serverless Inference (free tier)
- **Fallback:** Rule-based analysis (no API key required)

---

## Disclaimer

This application is a hackathon demo. All stock data is **mock/simulated**.  
All AI analysis is for educational purposes only and **not financial advice**.
