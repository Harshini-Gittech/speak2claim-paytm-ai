# Speak2Claim — Paytm Trust, Groq RAG Voice Assistant & Kavach AI

> Built for the **Paytm Build for India AI Hackathon – Bengaluru**  
> **Team:** Speak2Claim — Harshini A (Lead), Nagendra Ganesh Poojary

**Speak2Claim** unifies pre-PIN scam defense, a multilingual Groq RAG voice-and-claim copilot (English, Kannada, Hindi), and a **Partner Money & Kavach** payout-split flow inside one mobile-first web experience.

## Key Features
* **Pre-PIN Trust & Scam Shield:** Evaluates recipient trust passports, QR payloads, SMS links, and receipt forensics before UPI PIN authorization.
* **Multilingual Groq RAG Voice Assistant:** Policy-grounded chat and voice assistant (`EN`, `ಕನ್ನಡ`, `हिंदी`) that retrieves RBI/Paytm rules, logs structured grievance tickets (`PTM-GRV-...`), and prepares 1930 freeze dossiers.
* **Single-Stream TTS Engine:** Guarded audio/speech synthesis (`POST /api/trust/tts` with browser fallback) preventing overlapping voices.
* **Live Grievance Tracker:** End-to-end status tracking for stuck/failed UPI debits and dispute tickets.
* **Partner Money & Kavach:** AI-guided payout splitting (`POST /api/partner/split-payout`) across spendable cash, EMI reserves, Kavach shift cover, and Digital Gold sweeps.

## Tech Stack
* **Frontend:** React, Vite (`frontend/src/App.jsx`, `frontend/src/components/PartnerMoneyBundle.jsx`)
* **Backend:** FastAPI, Python, Uvicorn (`backend/main.py`)
* **AI & Voice:** Groq RAG (`openai/gpt-oss-20b`), TTS endpoint with Web Speech API fallback, Web Speech Recognition

## Project Structure
```text
speaktoclaim-paytm-ai/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/
│   │       └── PartnerMoneyBundle.jsx
│   └── package.json
├── .gitignore
└── README.md

Local Setup
1. Backend (FastAPI)
Bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # Windows PowerShell
pip install -r requirements.txt
cp .env.example .env        # Add your API keys to .env
python -m uvicorn main:app --reload --port 8000
2. Frontend (React + Vite)
Bash
cd frontend
npm install
npm run dev

Regulatory & Privacy Alignment
Designed to operate within RBI, NPCI, IRDAI, and SEBI frameworks using licensed banking/TPAP rails, regulated lending/NBFC partners, IRDAI-compliant insurers, and authorised Digital Gold partners.

DPDP Act aligned: explicit user confirmation before PIN/freeze actions and zero raw call-audio retention.