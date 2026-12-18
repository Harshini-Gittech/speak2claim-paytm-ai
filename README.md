# Speak2Claim — Paytm Trust, Groq RAG Voice Assistant & Kavach AI

An AI-native trust, voice-claims, and partner-protection prototype built for the **Paytm Build for India AI Hackathon – Bengaluru**.

**Speak2Claim** unifies pre-PIN scam defense, a multilingual Groq RAG voice-and-claim copilot (`EN`, `ಕನ್ನಡ`, `हिंदी`), and a **Partner Money & Kavach** payout-split workflow inside a mobile-first web experience.

## Screenshots

Upload your UI screenshots to a `docs/` folder in the repository (for example, `docs/voice-rag-chat.png` and `docs/live-tracker.png`), then commit so the paths below render on GitHub.

| Voice RAG & Multilingual Assistant | Live Grievance Tracker |
| :---: | :---: |
| ![Voice RAG & Multilingual Assistant](docs/voice-rag-chat.png) | ![Live Grievance Tracker](docs/live-tracker.png) |

## Key Features

- **Pre-PIN Trust & Scam Shield:** Evaluates recipient trust passports, QR payloads, SMS links, and receipt forensics before UPI PIN authorization.
- **Multilingual Groq RAG Voice Assistant:** Policy-grounded chat and voice assistant (`EN`, `ಕನ್ನಡ`, `हिंदी`) that retrieves RBI/Paytm guidance, logs structured grievance tickets (`PTM-GRV-...`), and prepares 1930 freeze dossiers.
- **Single-Stream TTS Engine:** Sequence-guarded audio synthesis (`POST /api/trust/tts` with browser `speechSynthesis` fallback) and blob-URL cleanup to prevent overlapping voices.
- **Live Grievance Tracker:** End-to-end status tracking for stuck/failed UPI debits and dispute escalation states.
- **Partner Money & Kavach:** AI-guided payout splitting (`POST /api/partner/split-payout`) across spendable cash, EMI reserves, Kavach shift cover, and Digital Gold sweeps.

## Architecture & Tech Stack

- **Frontend:** React, Vite (`frontend/src/App.jsx`, `frontend/src/components/PartnerMoneyBundle.jsx`)
- **Backend:** FastAPI, Python, Uvicorn (`backend/main.py`)
- **AI & Speech:** Groq RAG (`openai/gpt-oss-20b`), server TTS with Web Speech API fallback, Web Speech Recognition

## Project Structure

```text
speaktoclaim-paytm-ai/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
├── docs/
│   ├── voice-rag-chat.png
│   └── live-tracker.png
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/
│   │       └── PartnerMoneyBundle.jsx
│   └── package.json
├── .gitignore
└── README.md
```

## Local Setup

### 1. Backend (FastAPI)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # Windows PowerShell
pip install -r requirements.txt
cp .env.example .env        # Add required API keys (never commit .env)
python -m uvicorn main:app --reload --port 8000
```

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` after the API is running on `http://127.0.0.1:8000`.

## Regulatory & Privacy Alignment

- Designed to align with **RBI, NPCI, IRDAI, and SEBI** guardrails across licensed banking/TPAP rails, regulated lending/NBFC partners, IRDAI-compliant insurers, and authorised Digital Gold partners.
- **DPDP Act** posture: explicit user confirmation before PIN or freeze actions, with zero raw call-audio retention.
