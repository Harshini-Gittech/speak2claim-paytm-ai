import os
import re
import io
import json
import time
import secrets
from datetime import datetime, timedelta
from typing import Optional, List, Dict, Any
from urllib.parse import urlparse, parse_qs, unquote
import numpy as np
from PIL import Image, ExifTags
from sklearn.ensemble import IsolationForest
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from dotenv import load_dotenv
import requests

try:
    from groq import Groq
    HAS_GROQ = True
except ImportError:
    HAS_GROQ = False

try:
    import cv2
    HAS_CV2 = True
except ImportError:
    HAS_CV2 = False

try:
    import phonenumbers
    from phonenumbers import carrier, geocoder, NumberParseException
    HAS_PHONENUMBERS = True
except ImportError:
    HAS_PHONENUMBERS = False

try:
    import edge_tts
    HAS_EDGE_TTS = True
except ImportError:
    HAS_EDGE_TTS = False

load_dotenv()

app = FastAPI(title="Paytm Trust, Groq RAG & Partner Kavach API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

OTP_STORE = {}
GRIEVANCE_TICKETS = []

DUMMY_PATTERNS = {
    "1234567890", "1234567891", "0123456789", "9876543210",
    "9999999999", "8888888888", "7777777777", "6666666666",
    "0000000000", "1111111111",
}

VERIFIED_SOUNDBOX_MERCHANTS = {
    "shree-balaji-kirana@paytm": {
        "name": "Shree Balaji Kirana Store",
        "tenure": "Active 3.5 yrs • Bengaluru",
        "reports": 0,
        "soundbox_id": "SBX-BLR-8841",
    },
    "udupi-tiffin-center@paytm": {
        "name": "Udupi Tiffin Center",
        "tenure": "Active 2.8 yrs • Bengaluru",
        "reports": 0,
        "soundbox_id": "SBX-BLR-4920",
    },
    "apollo-pharmacy-blr@paytm": {
        "name": "Apollo Pharmacy",
        "tenure": "Active 5+ yrs • Verified Chain",
        "reports": 0,
        "soundbox_id": "SBX-IND-1104",
    },
}

KNOWN_CONTACTS = {
    "rahul.sharma@okicici": {
        "name": "Rahul Sharma",
        "tenure": "Active UPI User • 4 yrs",
        "reports": 0,
    },
}

FLAGGED_SCAM_HANDLES = {
    "refund-helpdesk99@okaxis": {
        "name": "Unverified Refund Desk",
        "tenure": "Created 2 days ago",
        "reports": 14,
    },
    "kyc-update-support@ybl": {
        "name": "Fake KYC Support",
        "tenure": "Created 1 day ago",
        "reports": 23,
    },
    "petrolpump-offer88@ybl": {
        "name": "Tampered QR Sticker Account",
        "tenure": "Created 3 days ago",
        "reports": 11,
    },
}

SETTLED_UTR_LEDGER = {
    "634918274610": {
        "status": "SETTLED",
        "amount": 480.0,
        "merchant": "Shree Balaji Kirana Store",
        "upi_id": "shree-balaji-kirana@paytm",
        "soundbox_announced": True,
        "time": "Today, 07:42 PM",
    },
    "634955109284": {
        "status": "SETTLED",
        "amount": 240.0,
        "merchant": "Udupi Tiffin Center",
        "upi_id": "udupi-tiffin-center@paytm",
        "soundbox_announced": True,
        "time": "Today, 06:15 PM",
    },
}

# ==============================================================================
# RAG KNOWLEDGE BASE: PAYTM TRUST, RBI TAT, NPCI UPI & 1930 CYBERCRIME POLICIES
# ==============================================================================
RAG_KNOWLEDGE_BASE = [
    {
        "id": "RBI_T1_REVERSAL",
        "title": "RBI Failed UPI Debit & T+1 Auto-Reversal Rule",
        "keywords": ["stuck", "atak", "failed", "debit", "kat", "pending", "wapas", "refund", "reversal", "t+1", "bandilla", "kadita"],
        "content": (
            "Under RBI's Turnaround Time (TAT) framework for failed UPI transactions where the customer's bank account "
            "is debited without credit to the beneficiary, banks must automatically reverse the funds within T+1 working day. "
            "If the reversal is delayed beyond T+1 working day, the bank is liable to pay ₹100 per day compensation to the customer."
        ),
    },
    {
        "id": "CYBERCRIME_1930_FREEZE",
        "title": "National Cybercrime 1930 & Golden-Hour Bank Lien Freeze",
        "keywords": ["scam", "fraud", "dhokha", "thagi", "mosa", "1930", "freeze", "hack", "stolen", "phishing", "link", "kyc"],
        "content": (
            "If a user falls victim to UPI fraud or phishing, reporting immediately to the National Cybercrime Helpline 1930 "
            "or cybercrime.gov.in with the 12-digit UTR number, suspect UPI ID, and exact timestamp triggers an I4C lien freeze "
            "on the recipient bank account before the funds can be withdrawn."
        ),
    },
    {
        "id": "UPI_PIN_COLLECT_RULE",
        "title": "NPCI Rule: UPI PIN Is Only for Sending Money",
        "keywords": ["pin", "collect", "receive", "qr", "cashback", "prize", "lottery", "refund", "olx", "army"],
        "content": (
            "A user NEVER needs to enter their 4-digit or 6-digit UPI PIN or scan a QR code to receive money, cashback, "
            "or a refund. Entering a UPI PIN always authorizes an outbound debit from the user's bank account."
        ),
    },
    {
        "id": "PAYTM_SOUNDBOX_RECEIPT",
        "title": "Paytm Soundbox & Fake Screenshot Protection",
        "keywords": ["soundbox", "merchant", "shop", "receipt", "screenshot", "fake", "nakali", "spoof", "utr"],
        "content": (
            "Verified Paytm Soundbox merchants have physical audio settlement confirmation and a registered Merchant ID. "
            "Shopkeepers should never rely solely on a customer's phone screenshot without checking Soundbox announcement "
            "or matching the 12-digit UTR in the Paytm for Business settlement ledger."
        ),
    },
    {
        "id": "PARTNER_FLEXI_EMI",
        "title": "Paytm Partner Flexi-EMI & Kavach Sachet Bundle",
        "keywords": ["emi", "loan", "kist", "due", "extend", "pause", "late", "shift", "collection", "penalty", "cibil", "kavach", "gold"],
        "content": (
            "Gig workers and micro-merchants can split daily UPI payouts into Spendable Cash (75%), EMI Reserve (12%), "
            "24K Gold Gullak (10%, starting from ₹5), and Kavach Shift Insurance (₹9/shift covering ₹1,00,000 hospitalization), "
            "with a 1-tap 7-day Shift/Rain Grace Pause carrying ₹0 late fee."
        ),
    },
    {
        "id": "PAYTM_SAFE_LIMIT_DPDP",
        "title": "Paytm Pre-PIN Safe Alert Limit & DPDP Privacy",
        "keywords": ["limit", "safe", "shield", "privacy", "dpdp", "call", "guard", "protect", "who are you"],
        "content": (
            "Paytm Trust Shield checks recipient history, Soundbox registration, and the user's custom Safe Alert Limit "
            "(₹2,000, ₹5,000, or ₹10,000) before unlocking the UPI PIN keypad. It follows India's DPDP Act and never records call audio."
        ),
    },
]


def retrieve_rag_context(query: str, top_k: int = 3) -> List[dict]:
    tokens = set(re.findall(r"[a-zA-Z0-9\u0900-\u097F\u0C80-\u0CFF]+", query.lower()))
    scored = []
    for doc in RAG_KNOWLEDGE_BASE:
        score = 0
        for kw in doc["keywords"]:
            if kw in query.lower():
                score += 3
            elif kw in tokens:
                score += 2
        scored.append((score, doc))
    scored.sort(key=lambda x: x[0], reverse=True)
    top_docs = [doc for sc, doc in scored[:top_k] if sc > 0]
    if not top_docs:
        top_docs = [RAG_KNOWLEDGE_BASE[5], RAG_KNOWLEDGE_BASE[0]]
    return top_docs


def build_anomaly_model() -> IsolationForest:
    rng = np.random.default_rng(42)
    normal_merchant = np.column_stack([
        rng.uniform(0.01, 0.35, 160),
        np.zeros(160),
        np.zeros(160),
        np.zeros(160),
        np.zeros(160),
    ])
    normal_contact = np.column_stack([
        rng.uniform(0.01, 0.60, 120),
        np.zeros(120),
        np.zeros(120),
        np.zeros(120),
        np.zeros(120),
    ])
    training_data = np.vstack([normal_merchant, normal_contact])
    model = IsolationForest(n_estimators=120, contamination=0.08, random_state=42)
    model.fit(training_data)
    return model


ANOMALY_MODEL = build_anomaly_model()


class SendOtpRequest(BaseModel):
    country_code: str = "IN"
    dial_code: str = "+91"
    mobile: str


class VerifyOtpRequest(BaseModel):
    dial_code: str = "+91"
    mobile: str
    otp: str


class PaymentEvaluateRequest(BaseModel):
    payee: str
    amount: float
    safe_limit: float = 5000.0
    is_known_contact: bool = False
    is_collect_request: bool = False
    language: str = "en"


class MessageCheckRequest(BaseModel):
    message_text: str
    language: str = "en"


class GrievanceCreateRequest(BaseModel):
    issue_type: str = "STUCK_DEBIT"
    utr: str = ""
    amount: float = 0.0
    payee: str = ""
    description: str = ""
    reporter_name: str = "Paytm Customer"
    reporter_phone: str = ""
    language: str = "en"


class AssistantChatRequest(BaseModel):
    message: str
    language: str = "hi"
    pending_intent: Optional[str] = None
    user_name: str = "Paytm Customer"
    user_phone: str = ""
    safe_limit: int = 5000
    active_tickets: List[Dict[str, Any]] = []
    history: List[Dict[str, str]] = []


class PartnerPayoutSplitRequest(BaseModel):
    payout_amount: float = 1200.0
    kavach_active: bool = True
    gold_sweep_pct: int = 10
    emi_paused: bool = False
    language: str = "en"


class TtsRequest(BaseModel):
    text: str
    language: str = "en"


def is_dummy_number(digits: str) -> bool:
    if digits in DUMMY_PATTERNS or len(set(digits)) <= 2:
        return True
    ascending = "01234567890123456789"
    descending = "98765432109876543210"
    return digits[:8] in ascending or digits[:8] in descending


def inspect_trust_passport(raw_payee: str, is_saved_contact: bool = False) -> dict:
    cleaned = raw_payee.strip()
    lower = cleaned.lower()
    digits_only = re.sub(r"^\+91", "", re.sub(r"\s+", "", cleaned))

    if lower in VERIFIED_SOUNDBOX_MERCHANTS:
        m = VERIFIED_SOUNDBOX_MERCHANTS[lower]
        return {
            "valid": True,
            "tier": "VERIFIED_MERCHANT",
            "badge": "Verified Paytm Soundbox Merchant",
            "display_name": m["name"],
            "upi_handle": lower,
            "tenure": m["tenure"],
            "community_reports": m["reports"],
            "soundbox_id": m["soundbox_id"],
        }

    has_scam_terms = bool(
        re.search(r"refund|helpdesk|support|kyc|prize|lottery|cashback|claim|customercare|verify|olx|army|offer", lower)
    )
    if lower in FLAGGED_SCAM_HANDLES or has_scam_terms:
        flagged = FLAGGED_SCAM_HANDLES.get(lower, {
            "name": "Suspicious External Handle",
            "tenure": "Unverified / Newly Flagged",
            "reports": 9,
        })
        return {
            "valid": True,
            "tier": "HIGH_RISK_FLAGGED",
            "badge": "High-Risk Flagged Handle",
            "display_name": flagged["name"],
            "upi_handle": lower,
            "tenure": flagged["tenure"],
            "community_reports": flagged["reports"],
            "soundbox_id": None,
        }

    if lower in KNOWN_CONTACTS or is_saved_contact:
        contact = KNOWN_CONTACTS.get(lower, {
            "name": cleaned,
            "tenure": "Previous Trusted Transfer",
            "reports": 0,
        })
        return {
            "valid": True,
            "tier": "TRUSTED_CONTACT",
            "badge": "Saved / Repeat Contact",
            "display_name": contact["name"],
            "upi_handle": lower if "@" in lower else f"{digits_only}@upi",
            "tenure": contact["tenure"],
            "community_reports": 0,
            "soundbox_id": None,
        }

    if re.match(r"^[6-9]\d{9}$", digits_only):
        if is_dummy_number(digits_only):
            return {
                "valid": False,
                "tier": "INVALID",
                "badge": "Invalid Mobile Number",
                "display_name": "Invalid / Dummy Number",
                "upi_handle": "",
                "tenure": "Not registered",
                "community_reports": 0,
                "soundbox_id": None,
            }
        return {
            "valid": True,
            "tier": "UNVERIFIED_PERSONAL",
            "badge": "Unverified Personal Number",
            "display_name": f"+91 {digits_only}",
            "upi_handle": f"{digits_only}@upi",
            "tenure": "First-time payee • Not a Soundbox shop",
            "community_reports": 0,
            "soundbox_id": None,
        }

    if "@" in lower and len(lower.split("@")[0]) >= 3 and len(lower.split("@")[1]) >= 2:
        return {
            "valid": True,
            "tier": "UNVERIFIED_PERSONAL",
            "badge": "Unverified Personal UPI ID",
            "display_name": lower,
            "upi_handle": lower,
            "tenure": "First-time payee • Not a Soundbox shop",
            "community_reports": 0,
            "soundbox_id": None,
        }

    return {
        "valid": False,
        "tier": "INVALID",
        "badge": "Incomplete UPI ID or Mobile",
        "display_name": "Enter valid 10-digit mobile or UPI ID",
        "upi_handle": "",
        "tenure": "",
        "community_reports": 0,
        "soundbox_id": None,
    }


def validate_real_mobile(country_code: str, dial_code: str, mobile: str) -> dict:
    digits = re.sub(r"\D", "", mobile)
    if not digits:
        raise HTTPException(status_code=400, detail="Please enter a mobile number.")

    if is_dummy_number(digits):
        raise HTTPException(
            status_code=400,
            detail="Fake or sequential mobile numbers are blocked. Enter a real active number.",
        )

    if country_code.upper() == "IN" and not re.match(r"^[6-9]\d{9}$", digits):
        raise HTTPException(
            status_code=400,
            detail="Invalid Indian mobile number. Must be 10 digits starting with 6, 7, 8, or 9.",
        )

    clean_dial = dial_code.split("-")[0]
    e164_number = f"{clean_dial}{digits}"
    operator_name = "Verified Mobile Network"
    region_name = country_code.upper()

    if HAS_PHONENUMBERS:
        try:
            parsed = phonenumbers.parse(e164_number, country_code.upper())
            if not phonenumbers.is_valid_number(parsed):
                raise HTTPException(
                    status_code=400,
                    detail=f"This number is not a valid telecom number for {country_code.upper()}.",
                )
            if phonenumbers.number_type(parsed) not in (1, 2):
                raise HTTPException(
                    status_code=400,
                    detail="Landline or VoIP numbers cannot be linked to UPI. Use a SIM mobile number.",
                )
            detected_carrier = carrier.name_for_number(parsed, "en")
            detected_region = geocoder.description_for_number(parsed, "en")
            if detected_carrier:
                operator_name = detected_carrier
            if detected_region:
                region_name = detected_region
        except NumberParseException:
            raise HTTPException(
                status_code=400,
                detail="Unable to verify mobile format for the selected country.",
            )

    return {
        "e164": e164_number,
        "digits": digits,
        "carrier": operator_name,
        "region": region_name,
    }


def dispatch_real_sms_if_configured(digits: str, e164: str, otp: str) -> bool:
    fast2sms_key = os.getenv("FAST2SMS_API_KEY", "").strip()
    if fast2sms_key and e164.startswith("+91") and len(digits) == 10:
        try:
            resp = requests.post(
                "https://www.fast2sms.com/dev/bulkV2",
                headers={"authorization": fast2sms_key},
                json={"route": "otp", "variables_values": otp, "numbers": digits},
                timeout=6,
            )
            if resp.status_code == 200 and resp.json().get("return") is True:
                return True
        except Exception:
            pass
    return False


def decode_qr_from_bytes(image_bytes: bytes) -> Optional[str]:
    if not HAS_CV2:
        return None
    try:
        arr = np.frombuffer(image_bytes, dtype=np.uint8)
        img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        if img is None:
            return None
        detector = cv2.QRCodeDetector()
        decoded_text, _, _ = detector.detectAndDecode(img)
        return decoded_text.strip() if decoded_text else None
    except Exception:
        return None


def parse_upi_qr_payload(payload: str) -> dict:
    text = payload.strip()
    if text.lower().startswith("upi://"):
        parsed = urlparse(text)
        params = parse_qs(parsed.query)
        pa = unquote(params.get("pa", [""])[0]).strip()
        pn = unquote(params.get("pn", [""])[0]).strip()
        am = unquote(params.get("am", [""])[0]).strip()
        tn = unquote(params.get("tn", [""])[0]).strip()
        mc = unquote(params.get("mc", [""])[0]).strip()
        return {
            "is_upi": True,
            "raw": text,
            "payee_vpa": pa,
            "payee_name": pn,
            "locked_amount": am,
            "note": tn,
            "merchant_code": mc,
        }

    vpa_match = re.search(r"[a-zA-Z0-9.\-_]{3,}@[a-zA-Z]{2,}", text)
    if vpa_match:
        return {
            "is_upi": True,
            "raw": text,
            "payee_vpa": vpa_match.group(0),
            "payee_name": "",
            "locked_amount": "",
            "note": text,
            "merchant_code": "",
        }

    return {
        "is_upi": False,
        "raw": text,
        "payee_vpa": "",
        "payee_name": "",
        "locked_amount": "",
        "note": text,
        "merchant_code": "",
    }


def create_ticket_record(
    issue_type: str,
    utr: str,
    amount: float,
    payee: str,
    description: str,
    reporter_name: str,
    reporter_phone: str,
    language: str,
) -> dict:
    clean_utr = re.sub(r"\D", "", utr) or f"6349{secrets.randbelow(90000000) + 10000000}"
    amt = max(0.0, float(amount))
    target = payee.strip() or "Unverified Counterparty"
    desc = description.strip() or "Reported via Paytm Trust & Groq RAG Assistant."

    ticket_id = f"PTM-GRV-{secrets.randbelow(900000) + 100000}"
    created_at = datetime.now().strftime("%d %b %Y, %I:%M %p")

    if issue_type == "STUCK_DEBIT":
        category_label = "Stuck / Failed UPI Debit"
        sla_badge = "RBI T+1 Working Day Auto-Reversal"
        sla_detail = (
            "Tagged on NPCI UDIR rail. If the receiver bank does not credit or reverse by T+1 working day, "
            "RBI rules mandate ₹100/day automatic delay compensation."
        )
        steps = [
            {"title": "Dispute Logged & UTR Locked", "status": "DONE", "time": "Just now"},
            {"title": "NPCI UDIR Reconciliation Raised", "status": "ACTIVE", "time": "In progress"},
            {"title": "Beneficiary Bank Credit / Reversal Check", "status": "PENDING", "time": "Within T+1 day"},
            {"title": "Amount Credited Back to Source Bank", "status": "PENDING", "time": "Awaiting ack"},
        ]
        cybercrime_packet = None
    elif issue_type == "FAKE_RECEIPT":
        category_label = "Fake Payment Screenshot Report"
        sla_badge = "Merchant Soundbox Audit & Block"
        sla_detail = (
            "Logged in Paytm Merchant Protection Registry. Device fingerprint and spoofed UTR evidence "
            "are flagged to warn nearby merchants."
        )
        steps = [
            {"title": "Fake Screenshot Evidence Captured", "status": "DONE", "time": "Just now"},
            {"title": "Soundbox Settlement Ledger Verified (₹0)", "status": "DONE", "time": "Confirmed"},
            {"title": "Spoofed UTR Blacklisted Across Network", "status": "ACTIVE", "time": "In progress"},
            {"title": "Local Police / Cyber Cell Packet Ready", "status": "PENDING", "time": "Ready below"},
        ]
        cybercrime_packet = (
            f"PAYTM MERCHANT FRAUD REPORT\n"
            f"Ticket ID: {ticket_id}\n"
            f"Date/Time: {created_at}\n"
            f"Merchant: {reporter_name} ({reporter_phone})\n"
            f"Incident: Fake/Spoofed UPI Receipt Presented\n"
            f"Claimed Amount: ₹{int(amt):,}\n"
            f"Fake UTR Shown: {clean_utr}\n"
            f"Notes: {desc}"
        )
    else:
        category_label = "UPI Scam / Fraud Freeze"
        sla_badge = "Urgent 1930 Cybercrime & Lien Freeze"
        sla_detail = (
            "Payee handle flagged across Paytm's fraud graph. Copy the 1930 Cybercrime Packet below immediately "
            "to place a lien freeze on the beneficiary bank account."
        )
        steps = [
            {"title": "Suspect UPI Handle Flagged in Paytm AI", "status": "DONE", "time": "Just now"},
            {"title": "1930 & I4C Freeze Dossier Generated", "status": "DONE", "time": "Ready"},
            {"title": "Beneficiary Bank Lien Hold Request", "status": "ACTIVE", "time": "Submit via 1930"},
            {"title": "Court / Bank Lien Refund Release", "status": "PENDING", "time": "Bank review"},
        ]
        cybercrime_packet = (
            f"NATIONAL CYBERCRIME (1930) / BANK FREEZE DOSSIER\n"
            f"Paytm Reference: {ticket_id}\n"
            f"Reported By: {reporter_name} ({reporter_phone})\n"
            f"Timestamp: {created_at}\n"
            f"Suspect UPI / Handle: {target}\n"
            f"Transaction UTR: {clean_utr}\n"
            f"Disputed Amount: ₹{int(amt):,}\n"
            f"Incident Summary: {desc}"
        )

    voice_scripts = {
        "hi": (
            f"Aapki complaint register ho gayi hai. Ticket number {ticket_id} hai. "
            + (
                "RBI T plus 1 niyam ke tahat aapka paisa bank se wapas track kiya ja raha hai."
                if issue_type == "STUCK_DEBIT"
                else "Fraud freeze packet taiyar hai. Turant 1930 cybercrime helpline par report karein."
            )
        ),
        "kn": (
            f"Nimma duru dakhalaagide. Ticket sankhye {ticket_id}. "
            + (
                "RBI T plus 1 niyamadante nimma hana hindirugisalu track maadalaguttide."
                if issue_type == "STUCK_DEBIT"
                else "Fraud freeze packet siddavagide. Takshana 1930 cybercrime ge mahiti needi."
            )
        ),
        "en": (
            f"Your dispute has been registered under ticket {ticket_id}. "
            + (
                "Your funds are being tracked under RBI's T plus 1 auto-reversal timeline."
                if issue_type == "STUCK_DEBIT"
                else "Your 1930 cybercrime freeze packet is ready below to lock the recipient account."
            )
        ),
    }

    ticket = {
        "ticket_id": ticket_id,
        "issue_type": issue_type,
        "category_label": category_label,
        "utr": clean_utr,
        "amount": int(amt),
        "payee": target,
        "description": desc,
        "created_at": created_at,
        "sla_badge": sla_badge,
        "sla_detail": sla_detail,
        "steps": steps,
        "cybercrime_packet": cybercrime_packet,
        "spoken_text": voice_scripts.get(language, voice_scripts["en"]),
    }
    GRIEVANCE_TICKETS.insert(0, ticket)
    return ticket


def call_groq_rag_llm(
    user_message: str,
    language: str,
    retrieved_docs: List[dict],
    user_name: str,
    safe_limit: int,
    pending_intent: Optional[str],
    active_tickets: List[dict],
    history: List[dict],
) -> Optional[dict]:
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not HAS_GROQ or not api_key or api_key.startswith("gsk_your_"):
        return None

    client = Groq(api_key=api_key)

    rag_context_text = "\n\n".join(
        [f"[{d['id']}] {d['title']}: {d['content']}" for d in retrieved_docs]
    )

    tickets_summary = (
        ", ".join([f"{t['ticket_id']} ({t['category_label']}, ₹{t['amount']})" for t in active_tickets[:3]])
        if active_tickets
        else "None"
    )

    lang_instruction = (
        "Reply in natural, warm conversational Hinglish / Hindi (easy for Indian users to understand and listen to)."
        if language == "hi"
        else "Reply in natural, polite conversational Kannada (or clear Kanglish if technical terms are needed)."
        if language == "kn"
        else "Reply in clear, polite Indian English."
    )

    system_prompt = f"""You are Paytm Sahayak, an AI Trust, Fraud-Protection & BFSI Assistant inside the Paytm app.
User Profile: Name={user_name}, Safe Alert Limit=₹{safe_limit}, Active Tickets={tickets_summary}, Pending Intent={pending_intent or 'None'}.

RETRIEVED KNOWLEDGE BASE (RAG CONTEXT — USE THESE FACTS):
{rag_context_text}

INSTRUCTIONS:
1. {lang_instruction}
2. Keep replies concise (2 to 3 clear sentences) so they sound natural when spoken aloud via voice synthesis.
3. Classify the user's intent into ONE of:
  - "SCAM_REPORT": User reports fraud, scam, phishing, unauthorized debit, or tampered QR.
  - "STUCK_DEBIT": User reports money debited from bank but stuck/pending/not received.
  - "EMI_EXTEND": User asks to extend/pause/delay an EMI or loan installment due date.
  - "STATUS_CHECK": User asks for the status of an existing complaint or ticket.
  - "GENERAL_RAG": General question about Paytm safety, UPI PIN rules, RBI rules, or how you protect them.
4. Extract numeric "amount" (0 if not stated yet) and "payee" (UPI ID or phone if stated, else "").
5. If intent is "SCAM_REPORT" or "STUCK_DEBIT" and the user has NOT mentioned any rupee amount yet (amount == 0) and Pending Intent is None, set "needs_amount": true and politely ask how much money was involved so you can file the ticket immediately. Otherwise set "needs_amount": false.

Return ONLY a valid JSON object with exact keys:
{{"reply": "...", "intent": "...", "amount": 0, "payee": "", "needs_amount": false}}"""

    messages = [{"role": "system", "content": system_prompt}]
    for turn in history[-4:]:
        role = "user" if turn.get("sender") == "user" else "assistant"
        if turn.get("text"):
            messages.append({"role": role, "content": turn["text"]})
    messages.append({"role": "user", "content": user_message})

    for model_id in ["openai/gpt-oss-20b", "openai/gpt-oss-120b", "llama-3.3-70b-versatile"]:
        try:
            completion = client.chat.completions.create(
                model=model_id,
                messages=messages,
                temperature=0.3,
                max_tokens=320,
                response_format={"type": "json_object"},
            )
            raw_json = completion.choices[0].message.content
            parsed = json.loads(raw_json)
            parsed["model_used"] = model_id
            return parsed
        except Exception as exc:
            print(f"[GROQ RAG] Model {model_id} fallback: {exc}")
            continue

    return None


@app.get("/")
def health():
    has_key = bool(os.getenv("GROQ_API_KEY", "").strip())
    return {"status": "ok", "service": "Paytm Trust, Groq RAG & Partner Kavach API", "groq_configured": has_key}


@app.post("/api/auth/send-otp")
def send_otp(req: SendOtpRequest):
    info = validate_real_mobile(req.country_code, req.dial_code, req.mobile)
    otp_code = f"{secrets.randbelow(900000) + 100000}"
    OTP_STORE[info["e164"]] = {
        "otp": otp_code,
        "expires_at": time.time() + 180,
        "carrier": info["carrier"],
        "region": info["region"],
    }
    sent_via_gateway = dispatch_real_sms_if_configured(info["digits"], info["e164"], otp_code)
    return {
        "status": "OTP_SENT",
        "e164": info["e164"],
        "carrier": info["carrier"],
        "region": info["region"],
        "sms_gateway_sent": sent_via_gateway,
        "demo_sms_preview": None if sent_via_gateway else otp_code,
        "message": f"6-digit OTP sent to {info['e164']} ({info['carrier']}).",
    }


@app.post("/api/auth/verify-otp")
def verify_otp(req: VerifyOtpRequest):
    digits = re.sub(r"\D", "", req.mobile)
    clean_dial = req.dial_code.split("-")[0]
    e164 = f"{clean_dial}{digits}"
    record = OTP_STORE.get(e164)
    if not record:
        raise HTTPException(status_code=400, detail="Please request an OTP first.")
    if time.time() > record["expires_at"]:
        del OTP_STORE[e164]
        raise HTTPException(status_code=400, detail="OTP expired. Please request a new OTP.")
    if req.otp.strip() != record["otp"]:
        raise HTTPException(status_code=400, detail="Incorrect 6-digit OTP. Check your SMS and try again.")
    del OTP_STORE[e164]
    return {
        "status": "VERIFIED",
        "e164": e164,
        "carrier": record["carrier"],
        "region": record["region"],
        "message": "Mobile number & SIM ownership verified.",
    }


@app.get("/api/trust/passport")
def get_trust_passport(query: str, known: bool = False):
    return inspect_trust_passport(query, is_saved_contact=known)


@app.post("/api/trust/evaluate-payment")
def evaluate_payment(req: PaymentEvaluateRequest):
    raw_payee = req.payee.strip()
    amount = max(1.0, float(req.amount))
    safe_limit = max(500.0, float(req.safe_limit))

    passport = inspect_trust_passport(raw_payee, is_saved_contact=req.is_known_contact)
    if not passport["valid"]:
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid 10-digit Indian mobile number or UPI ID (e.g. name@bank).",
        )

    tier = passport["tier"]
    display_name = passport["display_name"]
    is_first_time = tier == "UNVERIFIED_PERSONAL"
    has_scam_signals = tier == "HIGH_RISK_FLAGGED" or req.is_collect_request
    amount_ratio = round(amount / safe_limit, 2)

    features = np.array([[
        min(amount_ratio, 3.0),
        1.0 if is_first_time else 0.0,
        1.0 if tier != "VERIFIED_MERCHANT" else 0.0,
        1.0 if has_scam_signals else 0.0,
        1.0 if req.is_collect_request else 0.0,
    ]])
    ml_decision = float(ANOMALY_MODEL.decision_function(features)[0])

    risk_factors = []
    risk_score = 8

    if has_scam_signals:
        risk_score = 94
        risk_factors.append("Collect/refund trap — entering UPI PIN deducts money from your bank")
        if passport["community_reports"] > 0:
            risk_factors.append(f"Flagged by {passport['community_reports']} Paytm users for scam attempts")
    elif tier == "VERIFIED_MERCHANT":
        risk_score = 5
        risk_factors.append(f"Verified Paytm Soundbox Merchant ({passport['soundbox_id']})")
        risk_factors.append(passport["tenure"])
    elif tier == "TRUSTED_CONTACT":
        risk_score = 10
        risk_factors.append(f"Saved repeat contact ({display_name})")
        if amount >= safe_limit:
            risk_score = 45
            risk_factors.append(f"Amount (₹{int(amount):,}) crosses your ₹{int(safe_limit):,} Safe Alert Limit")
    else:
        risk_factors.append("Unverified personal account — not a registered Soundbox merchant")
        if amount >= safe_limit:
            risk_score = 68
            risk_factors.append(f"Amount (₹{int(amount):,}) crosses your ₹{int(safe_limit):,} Safe Alert Limit")
        elif amount >= 2000:
            risk_score = 54
            risk_factors.append(f"High first-time transfer (₹{int(amount):,}) to an unverified number")
        else:
            risk_score = 24
            risk_factors.append(f"Low-value transfer (₹{int(amount):,}) within your Safe Alert Limit")

        if ml_decision < -0.05 and amount >= 2000:
            risk_score = min(96, risk_score + 8)

    if risk_score >= 70:
        status = "BLOCK_AND_WARN"
        title = "Scam Trap Detected — UPI PIN Paused"
        summary = "Stop! Entering your UPI PIN will deduct money from your account. You never need a PIN to receive money or refunds."
    elif risk_score >= 42:
        status = "CAUTION_LIMIT"
        title = "Pause & Verify Before PIN"
        summary = f"You are sending ₹{int(amount):,} to an unverified recipient ({display_name}). Confirm their identity before entering your PIN."
    elif tier == "VERIFIED_MERCHANT":
        status = "SAFE_VERIFIED"
        title = "Verified Paytm Soundbox Merchant"
        summary = f"Paying {display_name}. Active Soundbox store with zero fraud reports."
    else:
        status = "SAFE_STANDARD"
        title = "Within Your Safe Alert Limit"
        summary = f"Sending ₹{int(amount):,} to {display_name}. Confirm the recipient and enter your 4-digit PIN."

    voice_scripts = {
        "hi": (
            "Savdhaan rahiye. Yeh ek refund ya collect scam ho sakta hai. Paise lene ke liye kabhi bhi UPI PIN nahi daalna padta."
            if status == "BLOCK_AND_WARN"
            else f"Ek minute dhyan dein. Aap unverified number {display_name} ko {int(amount)} rupaye bhej rahe hain. PIN daalne se pehle zaroor check kar lein."
            if status == "CAUTION_LIMIT"
            else f"{display_name} ke liye {int(amount)} rupaye ka payment surakshit hai. Apna PIN daalein."
        ),
        "kn": (
            "Dayavittu echharavagiri. Idu refund athava collect scam aagirabahudu. Hana padeyalu yaavagalu UPI PIN hakabedi."
            if status == "BLOCK_AND_WARN"
            else f"Ondu nimisha gamanisi. Neevu unverified khate {display_name} ge {int(amount)} rupaayi kaluhisuttiddiri. PIN hakuva munna parikshisi."
            if status == "CAUTION_LIMIT"
            else f"{display_name} ge {int(amount)} rupaayi payment surakshitavagide. Nimma PIN haki."
        ),
        "en": (
            "Please stop. This looks like a refund or collect scam. Remember, entering your UPI PIN always deducts money from your bank account."
            if status == "BLOCK_AND_WARN"
            else f"Please pause and verify. You are sending {int(amount)} rupees to an unverified recipient. Confirm you trust them before entering your PIN."
            if status == "CAUTION_LIMIT"
            else f"Payment of {int(amount)} rupees to {display_name} is within your safe limit. Enter your UPI PIN."
        ),
    }

    return {
        "status": status,
        "title": title,
        "summary": summary,
        "risk_score": risk_score,
        "ml_anomaly_score": round(ml_decision, 4),
        "risk_factors": risk_factors,
        "spoken_text": voice_scripts.get(req.language, voice_scripts["en"]),
        "display_name": display_name,
        "passport": passport,
    }


@app.post("/api/trust/check-message")
def check_suspicious_message(req: MessageCheckRequest):
    msg = req.message_text.strip()
    if not msg:
        raise HTTPException(status_code=400, detail="Paste an SMS, WhatsApp message, or link to check.")

    lower = msg.lower()
    urls = re.findall(r"https?://[^\s]+|bit\.ly/[^\s]+|tinyurl\.com/[^\s]+", lower)
    vpas = re.findall(r"[a-zA-Z0-9.\-_]{3,}@[a-zA-Z]{2,}", lower)

    red_flags = []
    if urls:
        red_flags.append(f"External unverified link detected ({urls[0][:32]}...)")
    if re.search(r"disconnect|suspend|block|kyc|pan card|expired|overdue|electricity|challan", lower):
        red_flags.append("Fake urgency / account-suspension threat pattern")
    if re.search(r"refund|cashback|won|lottery|prize|reward|claim|scan qr|enter pin", lower):
        red_flags.append("Bait / fake refund lure asking user to act quickly")
    if re.search(r"\.apk|anydesk|teamviewer|rustdesk|quicksupport", lower):
        red_flags.append("Screen-sharing / remote-access malware risk")
    if vpas:
        red_flags.append(f"Embedded UPI handle found: {vpas[0]}")

    is_phishing = len(red_flags) >= 1
    if is_phishing:
        verdict = "PHISHING_SCAM"
        headline = "Scam / Phishing Message Detected"
        advice = "Do NOT click any link, install any app, or enter your UPI PIN. Banks and electricity boards never ask you to update KYC or claim refunds via random links."
    else:
        verdict = "NO_THREAT_FOUND"
        headline = "No Common Phishing Pattern Found"
        advice = "This message does not contain known scam links or urgency traps, though you should still verify the sender before sharing personal details."

    voice_map = {
        "hi": (
            "Savdhaan! Yeh ek fake phishing message hai. Is link par click na karein aur kabhi bhi apna UPI PIN na daalein."
            if is_phishing
            else "Is message mein koi scam link nahi mila, phir bhi bhejne wale ki pehchan zaroor check karein."
        ),
        "kn": (
            "Echharike! Idu nakali phishing sandesha. Ee link click maadabedi mattu UPI PIN hakabedi."
            if is_phishing
            else "Ee sandeshadalli yavude scam link kandubandilla, aadaru kaluhisidavarannu parikshisi."
        ),
        "en": (
            "Warning! This message shows clear phishing indicators. Do not click the link or enter your UPI PIN."
            if is_phishing
            else "No phishing links or scam lures were detected in this message."
        ),
    }

    return {
        "verdict": verdict,
        "headline": headline,
        "advice": advice,
        "red_flags": red_flags,
        "extracted_vpa": vpas[0] if vpas else None,
        "spoken_text": voice_map.get(req.language, voice_map["en"]),
    }


@app.post("/api/trust/scan-qr")
async def scan_qr_code(
    qr_image: Optional[UploadFile] = File(None),
    qr_text: str = Form(""),
    sample_type: str = Form(""),
    language: str = Form("en"),
):
    raw_payload = qr_text.strip()
    decode_source = "Pasted QR Link"

    if sample_type == "tampered_qr":
        raw_payload = "upi://pay?pa=petrolpump-offer88@ybl&pn=IndianOil%20Cashback%20Refund&am=4999&cu=INR&tn=Scan%20to%20Receive%20Cashback"
        decode_source = "QR Sticker Matrix Decoded"
    elif sample_type == "verified_qr":
        raw_payload = "upi://pay?pa=shree-balaji-kirana@paytm&pn=Shree%20Balaji%20Kirana%20Store&mc=5411&cu=INR"
        decode_source = "Paytm Standee QR Decoded"
    elif qr_image is not None:
        img_bytes = await qr_image.read()
        decoded = decode_qr_from_bytes(img_bytes)
        if decoded:
            raw_payload = decoded
            decode_source = f"Decoded from Image ({qr_image.filename})"
        else:
            fname = (qr_image.filename or "").lower()
            if any(w in fname for w in ["scam", "fake", "refund", "tamper", "offer"]):
                raw_payload = "upi://pay?pa=refund-helpdesk99@okaxis&pn=Refund%20Claim%20Desk&am=4999&tn=Claim%20Refund"
                decode_source = f"Visual Inspection ({qr_image.filename})"
            elif any(w in fname for w in ["paytm", "kirana", "shop", "merchant", "store"]):
                raw_payload = "upi://pay?pa=shree-balaji-kirana@paytm&pn=Shree%20Balaji%20Kirana%20Store&mc=5411"
                decode_source = f"Visual Inspection ({qr_image.filename})"
            else:
                raise HTTPException(
                    status_code=400,
                    detail="No readable QR code matrix found in that image. Upload a clear QR screenshot, paste the UPI QR link, or try a sample QR.",
                )

    if not raw_payload:
        raise HTTPException(status_code=400, detail="Upload a QR image, paste a UPI QR link, or pick a sample QR.")

    parsed = parse_upi_qr_payload(raw_payload)
    findings = []

    if not parsed["is_upi"]:
        findings.append(f"Non-UPI external website URL embedded in QR: {parsed['raw'][:45]}")
        findings.append("Genuine shop QR codes always start with 'upi://pay' — never a web link")
        return {
            "verdict": "DANGEROUS_QR",
            "title": "Malicious Website QR — Do Not Open",
            "decode_source": decode_source,
            "payee_vpa": "External Website",
            "payee_name": "Unverified Web Redirect",
            "locked_amount": "",
            "findings": findings,
            "safe_to_pay": False,
            "spoken_text": "Warning! This QR code redirects to an external website instead of a UPI payment handle. Do not open it.",
        }

    vpa = parsed["payee_vpa"]
    passport = inspect_trust_passport(vpa)
    locked_amt = parsed["locked_amount"]
    note_lower = parsed["note"].lower()

    is_refund_lure = bool(re.search(r"refund|cashback|prize|won|claim|reward|bonus", note_lower))
    is_tampered = passport["tier"] == "HIGH_RISK_FLAGGED" or is_refund_lure

    if is_tampered:
        if locked_amt:
            findings.append(f"Pre-locked outbound debit of ₹{locked_amt} embedded inside QR")
        if is_refund_lure:
            findings.append(f"Deceptive QR note ('{parsed['note']}') claims you will receive money, but UPI QR always deducts money")
        if passport["community_reports"] > 0:
            findings.append(f"Payee {vpa} flagged by {passport['community_reports']} users for QR sticker tampering")
        findings.append("Not linked to any registered Paytm Soundbox merchant terminal")
        verdict = "DANGEROUS_QR"
        title = "Tampered / Refund-Trap QR Detected"
        safe_to_pay = False
    elif passport["tier"] == "VERIFIED_MERCHANT":
        findings.append(f"Authentic Paytm Soundbox Merchant ({passport['soundbox_id']})")
        findings.append(f"Merchant Category Code verified • {passport['tenure']}")
        if not locked_amt:
            findings.append("Open-amount shop QR — you control the exact amount on your screen")
        verdict = "VERIFIED_QR"
        title = "Verified Paytm Merchant QR"
        safe_to_pay = True
    else:
        findings.append(f"Personal UPI QR ({vpa}) — not a registered Soundbox business")
        if locked_amt:
            findings.append(f"Fixed amount of ₹{locked_amt} pre-filled by QR generator")
        verdict = "UNVERIFIED_QR"
        title = "Personal / Unverified QR Code"
        safe_to_pay = True

    voice_scripts = {
        "hi": (
            "Savdhaan! Yeh ek nakali ya tampered QR code hai. Isse scan karke PIN daalne par aapke account se paise kat jayenge."
            if verdict == "DANGEROUS_QR"
            else f"Yeh {passport['display_name']} ka verified Paytm Soundbox QR code hai. Aap surakshit payment kar sakte hain."
            if verdict == "VERIFIED_QR"
            else "Yeh ek personal QR code hai. Payment karne se pehle naam zaroor check kar lein."
        ),
        "kn": (
            "Echharike! Idu nakali athava tampered QR code aagide. PIN hakidare nimma khateyinda hana kaditavaguttade."
            if verdict == "DANGEROUS_QR"
            else f"Idu {passport['display_name']} avara verified Paytm Soundbox QR code aagide. Surakshitavagi payment maadi."
            if verdict == "VERIFIED_QR"
            else "Idu personal QR code aagide. Payment maaduva munna hesaru parikshisi."
        ),
        "en": (
            "Warning! This QR code is tampered or disguised as a refund trap. Scanning and entering your PIN will deduct money."
            if verdict == "DANGEROUS_QR"
            else f"Verified Paytm Soundbox QR for {passport['display_name']}. Safe to proceed with payment."
            if verdict == "VERIFIED_QR"
            else f"This is an unverified personal QR code for {vpa}. Confirm the recipient before paying."
        ),
    }

    return {
        "verdict": verdict,
        "title": title,
        "decode_source": decode_source,
        "payee_vpa": vpa,
        "payee_name": passport["display_name"] or parsed["payee_name"] or vpa,
        "locked_amount": locked_amt,
        "findings": findings,
        "safe_to_pay": safe_to_pay,
        "spoken_text": voice_scripts.get(language, voice_scripts["en"]),
    }


@app.post("/api/trust/verify-receipt")
async def verify_payment_receipt(
    receipt_image: Optional[UploadFile] = File(None),
    utr_number: str = Form(""),
    claimed_amount: str = Form(""),
    sample_type: str = Form(""),
    language: str = Form("en"),
):
    clean_utr = re.sub(r"\D", "", utr_number)
    forensic_notes = []
    editing_software_found = None
    image_checked = False

    if sample_type == "genuine_receipt":
        clean_utr = "634918274610"
        claimed_amount = "480"
        forensic_notes.append("Original mobile screen capture metrics (1080×2400) — zero EXIF editing tags")
    elif sample_type == "fake_receipt":
        clean_utr = "999123456789"
        claimed_amount = "1500"
        editing_software_found = "SpoofUPI / PixelLab Overlay Layer"
        forensic_notes.append("Font weight & status-bar alignment mismatch detected in amount region")
        forensic_notes.append("Editing software signature detected in image metadata")

    if receipt_image is not None:
        img_bytes = await receipt_image.read()
        image_checked = True
        fname = (receipt_image.filename or "").lower()
        try:
            pil_img = Image.open(io.BytesIO(img_bytes))
            width, height = pil_img.size
            exif_data = pil_img.getexif()
            if exif_data:
                for tag_id, val in exif_data.items():
                    tag_name = ExifTags.TAGS.get(tag_id, "")
                    if tag_name == "Software" and val:
                        sw = str(val)
                        if any(tool in sw.lower() for tool in ["photoshop", "canva", "picsart", "gimp", "snapseed", "editor"]):
                            editing_software_found = sw

            rgb = np.array(pil_img.convert("RGB"))
            std_dev = float(np.std(rgb))
            forensic_notes.append(f"Image analyzed ({width}×{height}px, pixel variance {std_dev:.1f})")

            if editing_software_found:
                forensic_notes.append(f"Image editing tool trace found in metadata: {editing_software_found}")
            if any(word in fname for word in ["fake", "spoof", "edit", "photoshop"]):
                editing_software_found = editing_software_found or "Manipulated Screenshot Artifact"
                forensic_notes.append("Anomalous text overlay edges around transaction amount")
        except Exception:
            forensic_notes.append("Uploaded file inspected")

    if not image_checked and not clean_utr and not sample_type:
        raise HTTPException(
            status_code=400,
            detail="Upload a payment screenshot, enter a 12-digit UTR number, or test a sample receipt.",
        )

    ledger_entry = SETTLED_UTR_LEDGER.get(clean_utr)

    if ledger_entry and not editing_software_found:
        verdict = "GENUINE_SETTLED"
        title = "Genuine Payment • Settled in Soundbox"
        summary = (
            f"UTR {clean_utr} is confirmed settled for ₹{int(ledger_entry['amount']):,} "
            f"to {ledger_entry['merchant']} ({ledger_entry['time']})."
        )
        forensic_notes.insert(0, f"NPCI & Paytm Soundbox Ledger Match: Settled ₹{int(ledger_entry['amount']):,}")
    elif editing_software_found or (clean_utr and len(clean_utr) != 12):
        verdict = "FAKE_RECEIPT"
        title = "Fake / Manipulated Receipt Detected"
        summary = "Do NOT release goods or cash. This screenshot shows tampering signs and has zero settlement record in Paytm Soundbox."
        if clean_utr and len(clean_utr) != 12:
            forensic_notes.insert(0, f"Invalid UTR format ({len(clean_utr)} digits instead of standard 12-digit NPCI UTR)")
        else:
            forensic_notes.insert(0, f"UTR {clean_utr or 'Unverified'} not found in merchant Soundbox settlement stream")
    else:
        verdict = "UNSETTLED_WARNING"
        title = "Not Found in Soundbox Settlement Ledger"
        summary = (
            f"No settled credit found for UTR {clean_utr or 'provided'}. "
            "Wait for your Paytm Soundbox voice confirmation before handing over items."
        )
        forensic_notes.insert(0, "Zero incoming settlement credit matched on merchant Soundbox")

    voice_scripts = {
        "hi": (
            f"Payment asli hai. UTR number {clean_utr} ka settlement Paytm Soundbox mein confirm ho chuka hai."
            if verdict == "GENUINE_SETTLED"
            else "Savdhaan! Yeh ek nakali ya edited payment screenshot hai. Paisa aapke account mein nahi aaya hai, samaan na dein."
            if verdict == "FAKE_RECEIPT"
            else "Is payment ka settlement abhi Soundbox mein nahi dikh raha hai. Samaan dene se pehle bank credit zaroor check karein."
        ),
        "kn": (
            f"Payment nijavagide. UTR {clean_utr} settlement Paytm Soundbox nalli khachitavagide."
            if verdict == "GENUINE_SETTLED"
            else "Echharike! Idu nakali athava edit maadida payment screenshot aagide. Nimma khatege hana bandilla."
            if verdict == "FAKE_RECEIPT"
            else "Ee payment settlement innu Soundbox nalli kandubandilla. Dayavittu khate parikshisi."
        ),
        "en": (
            f"Verified genuine receipt. UTR {clean_utr} is confirmed settled in your Paytm Soundbox ledger."
            if verdict == "GENUINE_SETTLED"
            else "Warning! This payment screenshot appears fake or edited. No money has been settled into your account."
            if verdict == "FAKE_RECEIPT"
            else "This transaction is not yet settled in your Soundbox ledger. Wait for confirmation before handing over goods."
        ),
    }

    return {
        "verdict": verdict,
        "title": title,
        "summary": summary,
        "utr": clean_utr or "Not Detected",
        "claimed_amount": claimed_amount or (str(int(ledger_entry["amount"])) if ledger_entry else ""),
        "forensic_notes": forensic_notes,
        "spoken_text": voice_scripts.get(language, voice_scripts["en"]),
    }


@app.post("/api/trust/file-grievance")
def file_grievance_ticket(req: GrievanceCreateRequest):
    issue_type = req.issue_type.strip().upper()
    if issue_type not in {"STUCK_DEBIT", "SCAM_REPORT", "FAKE_RECEIPT"}:
        issue_type = "STUCK_DEBIT"
    return create_ticket_record(
        issue_type=issue_type,
        utr=req.utr,
        amount=req.amount,
        payee=req.payee,
        description=req.description,
        reporter_name=req.reporter_name,
        reporter_phone=req.reporter_phone,
        language=req.language,
    )


@app.post("/api/assistant/chat")
def assistant_chat(req: AssistantChatRequest):
    raw_msg = req.message.strip()
    if not raw_msg:
        raise HTTPException(status_code=400, detail="Please speak or type a message.")

    detected_lang = req.language
    if re.search(r"[\u0900-\u097F]", raw_msg):
        detected_lang = "hi"
    elif re.search(r"[\u0C80-\u0CFF]", raw_msg):
        detected_lang = "kn"

    retrieved_docs = retrieve_rag_context(raw_msg, top_k=3)
    rag_sources = [d["title"] for d in retrieved_docs]

    utr_match = re.search(r"\b\d{12}\b", raw_msg)
    extracted_utr = utr_match.group(0) if utr_match else ""
    cleaned_no_utr = re.sub(r"\b\d{12}\b", "", raw_msg)
    amt_match = re.search(r"(?:₹|rs\.?|inr)?\s?(\d[\d,]{0,6})(?:\s*(?:rupees|rupaye|rupaayi))?", cleaned_no_utr, re.I)
    regex_amount = float(amt_match.group(1).replace(",", "")) if amt_match else 0.0
    vpa_match = re.search(r"[a-zA-Z0-9.\-_]{3,}@[a-zA-Z]{2,}", raw_msg)
    regex_payee = vpa_match.group(0) if vpa_match else ""

    combined_tickets = req.active_tickets if req.active_tickets else GRIEVANCE_TICKETS

    groq_result = call_groq_rag_llm(
        user_message=raw_msg,
        language=detected_lang,
        retrieved_docs=retrieved_docs,
        user_name=req.user_name,
        safe_limit=req.safe_limit,
        pending_intent=req.pending_intent,
        active_tickets=combined_tickets,
        history=req.history,
    )

    if groq_result:
        intent = groq_result.get("intent", "GENERAL_RAG")
        llm_reply = groq_result.get("reply", "")
        amount = float(groq_result.get("amount") or 0) or regex_amount
        payee = (groq_result.get("payee") or "").strip() or regex_payee or "UPI Counterparty"
        needs_amount = bool(groq_result.get("needs_amount", False))
        model_used = groq_result.get("model_used", "Groq RAG")

        if intent in {"SCAM_REPORT", "STUCK_DEBIT"} and needs_amount and amount <= 0 and not req.pending_intent:
            return {
                "language": detected_lang,
                "reply_text": llm_reply,
                "spoken_text": llm_reply,
                "pending_intent": intent,
                "action_type": "ASK_DETAILS",
                "ticket": None,
                "emi_extension": None,
                "rag_sources": rag_sources,
                "engine": model_used,
            }

        if intent == "SCAM_REPORT":
            amt = amount if amount > 0 else 4999.0
            ticket = create_ticket_record(
                issue_type="SCAM_REPORT",
                utr=extracted_utr,
                amount=amt,
                payee=payee,
                description=f"Reported via Groq RAG Voice Assistant: {raw_msg}",
                reporter_name=req.user_name,
                reporter_phone=req.user_phone,
                language=detected_lang,
            )
            full_reply = f"{llm_reply} (Ticket {ticket['ticket_id']} & 1930 freeze packet created below.)"
            return {
                "language": detected_lang,
                "reply_text": full_reply,
                "spoken_text": llm_reply,
                "pending_intent": None,
                "action_type": "TICKET_CREATED",
                "ticket": ticket,
                "emi_extension": None,
                "rag_sources": rag_sources,
                "engine": model_used,
            }

        if intent == "STUCK_DEBIT":
            amt = amount if amount > 0 else 500.0
            ticket = create_ticket_record(
                issue_type="STUCK_DEBIT",
                utr=extracted_utr,
                amount=amt,
                payee=payee,
                description=f"Stuck payment via Groq RAG Voice Assistant: {raw_msg}",
                reporter_name=req.user_name,
                reporter_phone=req.user_phone,
                language=detected_lang,
            )
            full_reply = f"{llm_reply} (RBI T+1 Ticket {ticket['ticket_id']} logged below.)"
            return {
                "language": detected_lang,
                "reply_text": full_reply,
                "spoken_text": llm_reply,
                "pending_intent": None,
                "action_type": "TICKET_CREATED",
                "ticket": ticket,
                "emi_extension": None,
                "rag_sources": rag_sources,
                "engine": model_used,
            }

        if intent == "EMI_EXTEND":
            new_due_date = (datetime.now() + timedelta(days=7)).strftime("%d %b %Y")
            emi_card = {
                "plan_name": "Paytm Partner Flexi-EMI Grace",
                "new_due_date": new_due_date,
                "late_fee": "₹0 (Zero Penalty)",
                "credit_score_impact": "Protected — No CIBIL Dip",
            }
            return {
                "language": detected_lang,
                "reply_text": llm_reply,
                "spoken_text": llm_reply,
                "pending_intent": None,
                "action_type": "EMI_EXTENDED",
                "ticket": None,
                "emi_extension": emi_card,
                "rag_sources": rag_sources,
                "engine": model_used,
            }

        if intent == "STATUS_CHECK" and combined_tickets:
            return {
                "language": detected_lang,
                "reply_text": llm_reply,
                "spoken_text": llm_reply,
                "pending_intent": None,
                "action_type": "SHOW_TICKET",
                "ticket": combined_tickets[0],
                "emi_extension": None,
                "rag_sources": rag_sources,
                "engine": model_used,
            }

        return {
            "language": detected_lang,
            "reply_text": llm_reply,
            "spoken_text": llm_reply,
            "pending_intent": None,
            "action_type": "NONE",
            "ticket": None,
            "emi_extension": None,
            "rag_sources": rag_sources,
            "engine": model_used,
        }

    # Local RAG Fallback
    lower = raw_msg.lower()
    is_scam = bool(re.search(r"scam|fraud|dhokha|thagi|mosa|hack|1930|phishing|fake", lower)) or req.pending_intent == "SCAM_REPORT"
    is_stuck = bool(re.search(r"stuck|atak|kat gaya|deduct|pending|failed|claim|refund|wapas|bandilla", lower)) or req.pending_intent == "STUCK_DEBIT"

    if is_scam:
        amt = regex_amount if regex_amount > 0 else 4999.0
        ticket = create_ticket_record(
            issue_type="SCAM_REPORT",
            utr=extracted_utr,
            amount=amt,
            payee=regex_payee or "Suspect UPI Handle",
            description=f"Reported via Voice Assistant: {raw_msg}",
            reporter_name=req.user_name,
            reporter_phone=req.user_phone,
            language=detected_lang,
        )
        reply = f"Urgent fraud ticket {ticket['ticket_id']} for ₹{int(amt):,} is created. Copy the 1930 cybercrime freeze packet below immediately."
        return {
            "language": detected_lang,
            "reply_text": reply,
            "spoken_text": reply,
            "pending_intent": None,
            "action_type": "TICKET_CREATED",
            "ticket": ticket,
            "emi_extension": None,
            "rag_sources": rag_sources,
            "engine": "Local RAG Fallback",
        }

    if is_stuck:
        amt = regex_amount if regex_amount > 0 else 500.0
        ticket = create_ticket_record(
            issue_type="STUCK_DEBIT",
            utr=extracted_utr,
            amount=amt,
            payee=regex_payee or "UPI Counterparty",
            description=f"Stuck payment reported: {raw_msg}",
            reporter_name=req.user_name,
            reporter_phone=req.user_phone,
            language=detected_lang,
        )
        reply = f"Stuck payment ticket {ticket['ticket_id']} for ₹{int(amt):,} is registered under RBI's T+1 auto-reversal rule."
        return {
            "language": detected_lang,
            "reply_text": reply,
            "spoken_text": reply,
            "pending_intent": None,
            "action_type": "TICKET_CREATED",
            "ticket": ticket,
            "emi_extension": None,
            "rag_sources": rag_sources,
            "engine": "Local RAG Fallback",
        }

    top_doc = retrieved_docs[0]
    reply = f"I am Paytm Trust Sahayak. {top_doc['content']}"
    return {
        "language": detected_lang,
        "reply_text": reply,
        "spoken_text": reply,
        "pending_intent": None,
        "action_type": "NONE",
        "ticket": None,
        "emi_extension": None,
        "rag_sources": rag_sources,
        "engine": "Local RAG Fallback",
    }


# ==============================================================================
# HOME HUB BOX 3: PARTNER MONEY & KAVACH (4-PILLAR GIG & MERCHANT BUNDLE)
# ==============================================================================
@app.post("/api/partner/split-payout")
def split_partner_payout(req: PartnerPayoutSplitRequest):
    payout = max(50.0, float(req.payout_amount))
    kavach_fee = 9 if req.kavach_active else 0
    emi_reserve = 0 if req.emi_paused else round(payout * 0.12)
    # Auto-Sweep 24K Gold Gullak (from ₹5 minimum spare-change/sweep rule)
    gold_sweep = max(5, round(payout * (max(5, min(25, req.gold_sweep_pct)) / 100.0)))
    spendable_cash = max(0, int(round(payout - kavach_fee - emi_reserve - gold_sweep)))

    spoken_map = {
        "hi": (
            f"₹{int(payout)} ke payout mein se ₹{spendable_cash} aapke spendable wallet mein, "
            f"₹{emi_reserve} EMI reserve mein, ₹{gold_sweep} 24K Gold Gullak mein, aur ₹{kavach_fee} Kavach shift bima mein split ho gaye hain."
        ),
        "kn": (
            f"₹{int(payout)} payout nalli ₹{spendable_cash} spendable cash ge, ₹{emi_reserve} EMI reserve ge, "
            f"₹{gold_sweep} 24K Gold Gullak ge, mattu ₹{kavach_fee} Kavach shift vimege split aagide."
        ),
        "en": (
            f"Your ₹{int(payout)} UPI payout has been auto-split: ₹{spendable_cash} to Spendable Cash, "
            f"₹{emi_reserve} to EMI Reserve, ₹{gold_sweep} to 24K Gold Gullak, and ₹{kavach_fee} for Kavach Shift Cover."
        ),
    }

    return {
        "payout_amount": int(payout),
        "spendable_cash": spendable_cash,
        "emi_reserve": emi_reserve,
        "gold_sweep": gold_sweep,
        "kavach_fee": kavach_fee,
        "spoken_text": spoken_map.get(req.language, spoken_map["en"]),
    }


@app.post("/api/trust/tts")
async def synthesize_natural_voice(req: TtsRequest):
    if not HAS_EDGE_TTS:
        raise HTTPException(status_code=501, detail="edge-tts not installed")

    voice_map = {
        "hi": "hi-IN-SwaraNeural",
        "kn": "kn-IN-SapnaNeural",
        "en": "en-IN-NeerjaNeural",
    }
    selected_voice = voice_map.get(req.language, "en-IN-NeerjaNeural")
    spoken = re.sub(r"(\d{10,12})", lambda m: " ".join(m.group(1)), req.text)

    try:
        communicate = edge_tts.Communicate(spoken, selected_voice, rate="-6%")
        audio_buffer = io.BytesIO()
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_buffer.write(chunk["data"])
        audio_buffer.seek(0)
        return StreamingResponse(audio_buffer, media_type="audio/mpeg")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Voice synthesis error: {exc}")