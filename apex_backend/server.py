"""
Apex Financial Wealth — FastAPI Backend
MongoDB Atlas via db.py — All data persisted to cloud.
Run: uvicorn server:app --reload --port 8000
"""

import uuid
import os
from datetime import datetime, date
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

from db import init_db, get_db, hash_password, verify_password, get_settings_dict

load_dotenv()

app = FastAPI(title="Apex Financial Wealth API", version="2.0.0")

# ── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Startup ───────────────────────────────────────────────────────────────────
@app.on_event("startup")
def startup():
    init_db()


# ══════════════════════════════════════════════════════════════════════════════
# Pydantic Request Schemas
# ══════════════════════════════════════════════════════════════════════════════

class RegisterRequest(BaseModel):
    phone: str
    password: str
    confirm_password: str
    full_name: Optional[str] = "Apex Investor"
    referral_code: Optional[str] = None

class LoginRequest(BaseModel):
    phone: str
    password: str

class DepositRequest(BaseModel):
    user_id: str
    vip_id: str
    payment_message: str
    screenshot_url: Optional[str] = None

class DepositActionRequest(BaseModel):
    admin_id: Optional[str] = "adm_admin"
    reason: Optional[str] = None

class WithdrawalRequest(BaseModel):
    user_id: str
    amount: float
    payout_phone: Optional[str] = None

class WithdrawalActionRequest(BaseModel):
    admin_id: Optional[str] = "adm_admin"
    reason: Optional[str] = None

class CheckInRequest(BaseModel):
    user_id: str

class AdjustBalanceRequest(BaseModel):
    user_id: str
    amount: float
    reason: str
    admin_id: Optional[str] = "adm_admin"

class UserStatusRequest(BaseModel):
    status: str # active, suspended
    reason: Optional[str] = None
    admin_id: Optional[str] = "adm_admin"

class UserNoteRequest(BaseModel):
    note: str
    admin_id: Optional[str] = "adm_admin"

class VipCreateRequest(BaseModel):
    name: str
    level: int
    tier: str
    purpose: str
    investment: float
    daily_earning: float
    duration_days: Optional[int] = 180
    vehicle_name: str
    vehicle_category: Optional[str] = "Fleet Asset"
    image: str
    referral_bonus: float
    badge: Optional[str] = "PREMIUM"
    badge_type: Optional[str] = "badge-hot"
    is_active: Optional[bool] = True
    admin_id: Optional[str] = "adm_admin"

class VipUpdateRequest(BaseModel):
    name: Optional[str] = None
    tier: Optional[str] = None
    purpose: Optional[str] = None
    investment: Optional[float] = None
    daily_earning: Optional[float] = None
    duration_days: Optional[int] = None
    vehicle_name: Optional[str] = None
    vehicle_category: Optional[str] = None
    image: Optional[str] = None
    referral_bonus: Optional[float] = None
    badge: Optional[str] = None
    badge_type: Optional[str] = None
    is_active: Optional[bool] = None
    admin_id: Optional[str] = "adm_admin"

class VehicleCreateRequest(BaseModel):
    name: str
    category: str
    image: str
    description: str
    units: Optional[int] = 10
    status: Optional[str] = "Active"
    admin_id: Optional[str] = "adm_admin"

class VehicleUpdateRequest(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    image: Optional[str] = None
    description: Optional[str] = None
    units: Optional[int] = None
    status: Optional[str] = None
    admin_id: Optional[str] = "adm_admin"

class NotificationBroadcastRequest(BaseModel):
    title: str
    message: str
    audience: str # all, active_vips, specific_vip, selected_users
    specific_vip: Optional[int] = None
    selected_users: Optional[list] = None
    admin_id: Optional[str] = "adm_admin"

class AdminCreateRequest(BaseModel):
    full_name: str
    phone: str
    password: str
    role: str = "admin" # super_admin, admin, finance_admin, support_admin, content_admin, auditor
    admin_id: Optional[str] = "adm_super"

class AdminUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    role: Optional[str] = None
    status: Optional[str] = None
    password: Optional[str] = None
    admin_id: Optional[str] = "adm_super"

class BonusUpdateRequest(BaseModel):
    welcome_bonus: Optional[float] = None
    daily_checkin_bonus: Optional[float] = None
    referral_reward_enabled: Optional[bool] = None
    admin_id: Optional[str] = "adm_admin"

class ProcessDailyEarningsRequest(BaseModel):
    admin_id: Optional[str] = "adm_admin"

class UpdateSettingsRequest(BaseModel):
    settings: dict
    admin_id: Optional[str] = "adm_admin"

class UploadRequest(BaseModel):
    image_data: Optional[str] = None

class ReferralAdjustRequest(BaseModel):
    admin_id: Optional[str] = "adm_admin"
    status: Optional[str] = None  # PENDING, ELIGIBLE, PAID, REJECTED, REVERSED
    reward_amount: Optional[float] = None
    reason: Optional[str] = None

class ReferralRewardUpdateRequest(BaseModel):
    admin_id: Optional[str] = "adm_admin"
    vip_level: int
    referral_bonus: float


# ══════════════════════════════════════════════════════════════════════════════
# Helper: serialize MongoDB doc (remove _id, normalize fields)
# ══════════════════════════════════════════════════════════════════════════════

def _clean(doc: dict) -> dict:
    """Remove _id ObjectId and return a JSON-safe dict."""
    if doc is None:
        return {}
    doc.pop("_id", None)
    return doc

def _clean_many(docs) -> list:
    return [_clean(dict(d)) for d in docs]


# ══════════════════════════════════════════════════════════════════════════════
# Health
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/health")
@app.get("/api")
@app.get("/")
def health():
    return {
        "platform": "Apex Financial Wealth API",
        "version": "2.0.0",
        "currency": "RWF",
        "status": "online",
        "database": "MongoDB Atlas",
        "timestamp": datetime.utcnow().isoformat()
    }


# ══════════════════════════════════════════════════════════════════════════════
# VIP Packages
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/vips")
def get_vips():
    db = get_db()
    vips = _clean_many(db.vip_packages.find({"is_active": True}, sort=[("level", 1)]))
    return {"success": True, "vips": vips}


# ══════════════════════════════════════════════════════════════════════════════
# System Settings
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/settings")
def get_settings():
    db = get_db()
    settings = get_settings_dict(db)
    return {"success": True, "settings": settings}

@app.post("/api/settings")
def update_settings(body: UpdateSettingsRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()
    for k, v in body.settings.items():
        db.system_settings.update_one(
            {"key": k},
            {"$set": {"key": k, "value": str(v), "updated_at": now}},
            upsert=True
        )
    # Audit log
    audit_id = f"aud_{uuid.uuid4().hex[:8]}"
    db.admin_audit_logs.insert_one({
        "id": audit_id,
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "UPDATE_SETTINGS",
        "entity_type": "settings",
        "entity_id": "global_config",
        "old_value": "System settings update",
        "new_value": str(body.settings),
        "timestamp": now[:19]
    })
    return {"success": True, "message": "Settings updated successfully"}


# ══════════════════════════════════════════════════════════════════════════════
# Auth — Register & Login
# ══════════════════════════════════════════════════════════════════════════════

@app.post("/api/auth/register")
def register(body: RegisterRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    if not body.phone or not body.password:
        raise HTTPException(400, "Phone number and password are required")

    if body.password != body.confirm_password:
        raise HTTPException(400, "Passwords do not match")

    # Normalize phone
    phone = body.phone.strip()
    if phone.startswith("+250"):
        phone = phone[4:]
    elif phone.startswith("250"):
        phone = phone[3:]
    phone = phone.lstrip("0")
    formatted_phone = f"+250{phone}"

    if db.users.find_one({"phone": formatted_phone}):
        raise HTTPException(400, "Phone number is already registered")

    # Validate referrer (Rule 1, Rule 2, Rule 3)
    ref_code_input = (body.referral_code or "").strip().upper()
    valid_referrer = None
    referrer_user = None
    if ref_code_input:
        ref_candidate = db.users.find_one({"referral_code": ref_code_input})
        if ref_candidate and ref_candidate.get("phone") != formatted_phone:
            valid_referrer = ref_code_input
            referrer_user = ref_candidate

    new_user_id = f"usr_{uuid.uuid4().hex[:10]}"
    new_ref_code = "AFW" + uuid.uuid4().hex[:5].upper()
    password_hash = hash_password(body.password)

    settings = get_settings_dict(db)
    welcome_bonus = float(settings.get("welcomeBonus", 500))

    user_doc = {
        "id": new_user_id,
        "full_name": (body.full_name or "Apex Investor").strip(),
        "phone": formatted_phone,
        "password_hash": password_hash,
        "referral_code": new_ref_code,
        "referred_by": valid_referrer,
        "role": "user",
        "wallet_balance": welcome_bonus,
        "total_earned": welcome_bonus,
        "total_withdrawn": 0.0,
        "active_vip_id": None,
        "active_vip_level": None,
        "vip_activated_at": None,
        "check_in_streak": 0,
        "last_check_in_date": None,
        "status": "active",
        "created_at": now
    }
    db.users.insert_one(user_doc)

    # Record referral in referrals collection & notify referrer (Rules 4, 7, 15, 24)
    if valid_referrer and referrer_user:
        masked_phone = formatted_phone[:6] + "****" + formatted_phone[-3:] if len(formatted_phone) >= 9 else formatted_phone
        ref_entry_id = f"ref_{uuid.uuid4().hex[:8]}"
        db.referrals.insert_one({
            "id": ref_entry_id,
            "referrer_user_id": referrer_user["id"],
            "referrer_phone": referrer_user.get("phone"),
            "referrer_name": referrer_user.get("full_name"),
            "referred_user_id": new_user_id,
            "referred_user_phone": formatted_phone,
            "referred_user_name": user_doc["full_name"],
            "referral_code": valid_referrer,
            "status": "PENDING",
            "qualifying_vip_id": None,
            "qualifying_vip_level": None,
            "reward_amount": 0.0,
            "reward_transaction_id": None,
            "created_at": now,
            "qualified_at": None,
            "paid_at": None
        })
        # Referral registered notification (Rule 24)
        db.notifications.insert_one({
            "id": f"notif_{uuid.uuid4().hex[:8]}",
            "user_id": referrer_user["id"],
            "type": "referral_registered",
            "title": "New Referral Registered",
            "message": f"A new user ({masked_phone}) has registered using your referral code {valid_referrer}. Reward will be credited once they activate a qualifying VIP plan.",
            "status": "unread",
            "created_at": now
        })

    # Welcome bonus transaction
    if welcome_bonus > 0:
        db.transactions.insert_one({
            "id": f"tx_{uuid.uuid4().hex[:8]}",
            "user_id": new_user_id,
            "date": now[:16].replace("T", " "),
            "type": "Welcome Bonus",
            "category": "bonus",
            "amount": welcome_bonus,
            "fee": 0.0,
            "direction": "credit",
            "status": "Completed",
            "description": "Account registration gift",
            "created_at": now
        })

    user_doc.pop("password_hash", None)
    user_doc.pop("_id", None)
    return {"success": True, "message": "Registration successful", "user": user_doc}


@app.post("/api/auth/login")
def login(body: LoginRequest):
    db = get_db()

    if not body.phone or not body.password:
        raise HTTPException(400, "Phone and password are required")

    phone = body.phone.strip()
    if phone.startswith("+250"):
        phone = phone[4:]
    elif phone.startswith("250"):
        phone = phone[3:]
    phone = phone.lstrip("0")
    formatted_phone = f"+250{phone}"

    user = db.users.find_one({"phone": formatted_phone})
    if not user or not verify_password(body.password, user.get("password_hash", "")):
        raise HTTPException(401, "Invalid phone number or password")

    if user.get("status") == "suspended":
        raise HTTPException(403, "This account is suspended. Please contact customer support.")

    user_doc = _clean(dict(user))
    user_doc.pop("password_hash", None)
    return {"success": True, "message": "Login successful", "user": user_doc}


# ══════════════════════════════════════════════════════════════════════════════
# Single User Fetch (for refreshing balance after actions)
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/users/{user_id}")
def get_user(user_id: str):
    db = get_db()
    user = db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(404, "User not found")
    user_doc = _clean(dict(user))
    user_doc.pop("password_hash", None)
    return {"success": True, "user": user_doc}


# ══════════════════════════════════════════════════════════════════════════════
# Deposits
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/deposits")
def get_deposits(user_id: Optional[str] = Query(None)):
    db = get_db()
    query = {"user_id": user_id} if user_id else {}
    deposits = _clean_many(db.deposits.find(query, sort=[("submitted_at", -1)]))
    return {"success": True, "deposits": deposits}


@app.post("/api/deposits")
def submit_deposit(body: DepositRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    if not body.payment_message or len(body.payment_message.strip()) < 15:
        raise HTTPException(400, "Complete SMS payment message is required")

    user = db.users.find_one({"id": body.user_id})
    vip = db.vip_packages.find_one({"id": body.vip_id})

    if not user:
        raise HTTPException(404, "User not found")
    if not vip:
        raise HTTPException(404, "VIP package not found")

    dep_id = f"dep_{uuid.uuid4().hex[:8]}"
    dep_doc = {
        "id": dep_id,
        "user_id": body.user_id,
        "user_phone": user["phone"],
        "user_name": user["full_name"],
        "vip_id": vip["id"],
        "vip_level": vip["level"],
        "amount": vip["investment"],
        "payment_message": body.payment_message.strip(),
        "screenshot_url": body.screenshot_url,
        "status": "PENDING",
        "rejection_reason": None,
        "submitted_at": now,
        "reviewed_at": None,
        "reviewed_by": None
    }
    db.deposits.insert_one(dep_doc)
    dep_doc.pop("_id", None)

    return {
        "success": True,
        "message": "Deposit submitted for verification. VIP earnings begin strictly after Admin approval.",
        "deposit_id": dep_id,
        "deposit": dep_doc
    }


@app.post("/api/deposits/{dep_id}/approve")
def approve_deposit(dep_id: str, body: DepositActionRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    dep = db.deposits.find_one({"id": dep_id})
    if not dep:
        raise HTTPException(404, "Deposit not found")

    if dep["status"] != "PENDING":
        raise HTTPException(400, f"Deposit is already {dep['status']}")

    vip = db.vip_packages.find_one({"id": dep["vip_id"]})
    if not vip:
        raise HTTPException(404, "VIP package not found")

    # 1. Update deposit status
    db.deposits.update_one(
        {"id": dep_id},
        {"$set": {"status": "APPROVED", "reviewed_at": now, "reviewed_by": body.admin_id}}
    )

    # 2. Activate VIP on user
    db.users.update_one(
        {"id": dep["user_id"]},
        {"$set": {
            "active_vip_id": vip["id"],
            "active_vip_level": vip["level"],
            "vip_activated_at": now
        }}
    )

    # 3. VIP activation transaction (debit — investment goes out of wallet)
    db.transactions.insert_one({
        "id": f"tx_{uuid.uuid4().hex[:8]}",
        "user_id": dep["user_id"],
        "date": now[:16].replace("T", " "),
        "type": "VIP Activation",
        "category": "deposit",
        "amount": -dep["amount"],
        "fee": 0.0,
        "direction": "debit",
        "status": "Completed",
        "description": f"{vip['name']} ({vip['vehicle_name']}) activated",
        "created_at": now
    })

    # 4. Referral bonus to referrer (Rules 4, 5, 6, 7, 8, 10, 14, 15, 21, 22, 24)
    settings = get_settings_dict(db)
    ref_enabled = (settings.get("referralRewardEnabled", "true") == "true")
    user = db.users.find_one({"id": dep["user_id"]})
    referred_by = user.get("referred_by") if user else None

    if ref_enabled and referred_by:
        referrer = db.users.find_one({"referral_code": referred_by})
        if referrer and referrer.get("id") != dep["user_id"]:
            # Find referral tracking record
            ref_record = db.referrals.find_one({
                "referrer_user_id": referrer["id"],
                "referred_user_id": dep["user_id"]
            })
            if not ref_record:
                # Upsert record if registering was legacy or without referral row
                ref_record_id = f"ref_{uuid.uuid4().hex[:8]}"
                ref_record = {
                    "id": ref_record_id,
                    "referrer_user_id": referrer["id"],
                    "referrer_phone": referrer.get("phone"),
                    "referrer_name": referrer.get("full_name"),
                    "referred_user_id": dep["user_id"],
                    "referred_user_phone": user.get("phone"),
                    "referred_user_name": user.get("full_name"),
                    "referral_code": referred_by,
                    "status": "PENDING",
                    "qualifying_vip_id": None,
                    "qualifying_vip_level": None,
                    "reward_amount": 0.0,
                    "reward_transaction_id": None,
                    "created_at": now,
                    "qualified_at": None,
                    "paid_at": None
                }
                db.referrals.insert_one(ref_record)

            # Rule 4 & 22: Only award reward if not already paid
            if ref_record.get("status") != "PAID":
                ref_bonus = float(vip.get("referral_bonus", 0))
                tx_ref_id = f"tx_ref_{uuid.uuid4().hex[:8]}"

                if ref_bonus > 0:
                    # Credit referrer's wallet balance
                    db.users.update_one(
                        {"id": referrer["id"]},
                        {"$inc": {"wallet_balance": ref_bonus, "total_earned": ref_bonus}}
                    )

                    # Create ledger transaction (Rule 14)
                    db.transactions.insert_one({
                        "id": tx_ref_id,
                        "user_id": referrer["id"],
                        "date": now[:16].replace("T", " "),
                        "type": "Referral Bonus",
                        "category": "referral",
                        "amount": ref_bonus,
                        "fee": 0.0,
                        "direction": "credit",
                        "status": "Completed",
                        "description": f"Referral reward for {user.get('full_name')} activating {vip['name']}",
                        "source_user_id": dep["user_id"],
                        "vip_id": vip["id"],
                        "vip_level": vip["level"],
                        "created_at": now
                    })

                    # Update referral status to PAID (Rule 10 & 15)
                    db.referrals.update_one(
                        {"id": ref_record["id"]},
                        {"$set": {
                            "status": "PAID",
                            "qualifying_vip_id": vip["id"],
                            "qualifying_vip_level": vip["level"],
                            "reward_amount": ref_bonus,
                            "reward_transaction_id": tx_ref_id,
                            "qualified_at": now,
                            "paid_at": now
                        }}
                    )

                    # Send notification to referrer (Rule 13 & 24)
                    u_phone = user.get("phone", "")
                    masked_u_phone = u_phone[:6] + "****" + u_phone[-3:] if len(u_phone) >= 9 else u_phone
                    db.notifications.insert_one({
                        "id": f"notif_{uuid.uuid4().hex[:8]}",
                        "user_id": referrer["id"],
                        "type": "referral_reward_credited",
                        "title": "Referral Reward Credited! 🎁",
                        "message": f"Congratulations! A referral reward of {ref_bonus:,.0f} RWF has been credited to your wallet for referral {masked_u_phone} activating {vip['name']}.",
                        "status": "unread",
                        "created_at": now
                    })

    # 5. Audit log
    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "APPROVED_DEPOSIT",
        "entity_type": "deposit",
        "entity_id": dep_id,
        "old_value": "PENDING",
        "new_value": f"APPROVED (VIP {dep['vip_level']} - {dep['amount']:,.0f} RWF)",
        "timestamp": now[:19]
    })

    return {"success": True, "message": f"Deposit {dep_id} approved. VIP {vip['level']} is now active!"}


@app.post("/api/deposits/{dep_id}/reject")
def reject_deposit(dep_id: str, body: DepositActionRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    dep = db.deposits.find_one({"id": dep_id})
    if not dep:
        raise HTTPException(404, "Deposit not found")

    reason = body.reason or "Payment SMS verification failed"
    db.deposits.update_one(
        {"id": dep_id},
        {"$set": {"status": "REJECTED", "reviewed_at": now, "reviewed_by": body.admin_id, "rejection_reason": reason}}
    )

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "REJECTED_DEPOSIT",
        "entity_type": "deposit",
        "entity_id": dep_id,
        "old_value": "PENDING",
        "new_value": f"REJECTED (Reason: {reason})",
        "timestamp": now[:19]
    })

    return {"success": True, "message": f"Deposit {dep_id} rejected"}


# ══════════════════════════════════════════════════════════════════════════════
# Withdrawals
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/withdrawals")
def get_withdrawals(user_id: Optional[str] = Query(None)):
    db = get_db()
    query = {"user_id": user_id} if user_id else {}
    withdrawals = _clean_many(db.withdrawals.find(query, sort=[("requested_at", -1)]))
    return {"success": True, "withdrawals": withdrawals}


@app.post("/api/withdrawals")
def submit_withdrawal(body: WithdrawalRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    settings = get_settings_dict(db)
    min_wth = float(settings.get("minimumWithdrawal", 2000))
    fee_pct = float(settings.get("withdrawalFeePercent", 20))

    if body.amount < min_wth:
        raise HTTPException(400, f"Minimum withdrawal amount is {min_wth:,.0f} RWF")

    user = db.users.find_one({"id": body.user_id})
    if not user:
        raise HTTPException(404, "User not found")

    if user["wallet_balance"] < body.amount:
        raise HTTPException(400, "Insufficient wallet balance")

    fee = round(body.amount * (fee_pct / 100.0))
    net_payout = body.amount - fee
    wth_id = f"wth_{uuid.uuid4().hex[:8]}"
    payout_phone = body.payout_phone or user["phone"]

    # Deduct balance immediately
    db.users.update_one(
        {"id": body.user_id},
        {"$inc": {"wallet_balance": -body.amount, "total_withdrawn": body.amount}}
    )

    wth_doc = {
        "id": wth_id,
        "user_id": body.user_id,
        "user_phone": user["phone"],
        "user_name": user["full_name"],
        "amount": body.amount,
        "fee": fee,
        "net_payout": net_payout,
        "payout_phone": payout_phone,
        "status": "PENDING",
        "rejection_reason": None,
        "requested_at": now,
        "processed_at": None
    }
    db.withdrawals.insert_one(wth_doc)

    # Pending transaction record
    db.transactions.insert_one({
        "id": f"tx_{uuid.uuid4().hex[:8]}",
        "user_id": body.user_id,
        "date": now[:16].replace("T", " "),
        "type": "Withdrawal",
        "category": "withdrawal",
        "amount": -body.amount,
        "fee": fee,
        "direction": "debit",
        "status": "Pending",
        "description": f"MTN MoMo payout to {payout_phone}",
        "created_at": now
    })

    wth_doc.pop("_id", None)
    return {
        "success": True,
        "message": f"Withdrawal of {body.amount:,.0f} RWF requested (Net payout: {net_payout:,.0f} RWF)",
        "withdrawal_id": wth_id,
        "withdrawal": wth_doc
    }


@app.post("/api/withdrawals/{wth_id}/approve")
def approve_withdrawal(wth_id: str, body: WithdrawalActionRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    wth = db.withdrawals.find_one({"id": wth_id})
    if not wth:
        raise HTTPException(404, "Withdrawal not found")

    if wth["status"] != "PENDING":
        raise HTTPException(400, f"Withdrawal is already {wth['status']}")

    db.withdrawals.update_one({"id": wth_id}, {"$set": {"status": "COMPLETED", "processed_at": now}})
    # Update associated transaction to Completed
    db.transactions.update_one(
        {"user_id": wth["user_id"], "type": "Withdrawal", "amount": -wth["amount"], "status": "Pending"},
        {"$set": {"status": "Completed"}}
    )

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "APPROVED_WITHDRAWAL",
        "entity_type": "withdrawal",
        "entity_id": wth_id,
        "old_value": "PENDING",
        "new_value": f"COMPLETED (Net: {wth['net_payout']:,.0f} RWF, Fee: {wth['fee']:,.0f} RWF)",
        "timestamp": now[:19]
    })

    return {"success": True, "message": f"Withdrawal {wth_id} approved and disbursed"}


@app.post("/api/withdrawals/{wth_id}/reject")
def reject_withdrawal(wth_id: str, body: WithdrawalActionRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    wth = db.withdrawals.find_one({"id": wth_id})
    if not wth:
        raise HTTPException(404, "Withdrawal not found")

    if wth["status"] != "PENDING":
        raise HTTPException(400, f"Withdrawal is already {wth['status']}")

    reason = body.reason or "MoMo account verification failed"
    db.withdrawals.update_one(
        {"id": wth_id},
        {"$set": {"status": "REJECTED", "processed_at": now, "rejection_reason": reason}}
    )

    # Refund user balance
    db.users.update_one(
        {"id": wth["user_id"]},
        {"$inc": {"wallet_balance": wth["amount"], "total_withdrawn": -wth["amount"]}}
    )

    # Mark transaction as Rejected
    db.transactions.update_one(
        {"user_id": wth["user_id"], "type": "Withdrawal", "amount": -wth["amount"], "status": "Pending"},
        {"$set": {"status": "Rejected"}}
    )

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "REJECTED_WITHDRAWAL",
        "entity_type": "withdrawal",
        "entity_id": wth_id,
        "old_value": "PENDING",
        "new_value": f"REJECTED — Refunded {wth['amount']:,.0f} RWF (Reason: {reason})",
        "timestamp": now[:19]
    })

    return {"success": True, "message": f"Withdrawal {wth_id} rejected and amount refunded to wallet"}


# ══════════════════════════════════════════════════════════════════════════════
# Transactions
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/transactions")
def get_transactions(user_id: Optional[str] = Query(None)):
    db = get_db()
    query = {"user_id": user_id} if user_id else {}
    txs = _clean_many(db.transactions.find(query, sort=[("created_at", -1)]))
    return {"success": True, "transactions": txs}


# ══════════════════════════════════════════════════════════════════════════════
# Referrals
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/referrals")
def get_referrals(user_id: str = Query(...)):
    db = get_db()

    user = db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(404, "User not found")

    ref_code = user.get("referral_code", "")

    # Query referral records
    ref_records = list(db.referrals.find({"referrer_user_id": user_id}, sort=[("created_at", -1)]))

    # If no records in referrals collection, fallback to users where referred_by == ref_code
    if not ref_records and ref_code:
        invited_users = list(db.users.find({"referred_by": ref_code}, sort=[("created_at", -1)]))
        for u in invited_users:
            v_level = u.get("active_vip_level")
            ref_records.append({
                "id": f"ref_{u['id']}",
                "referrer_user_id": user_id,
                "referrer_phone": user.get("phone"),
                "referrer_name": user.get("full_name"),
                "referred_user_id": u["id"],
                "referred_user_phone": u.get("phone", ""),
                "referred_user_name": u.get("full_name", "Apex Investor"),
                "referral_code": ref_code,
                "status": "PAID" if v_level else "PENDING",
                "qualifying_vip_level": v_level,
                "reward_amount": 0.0,
                "created_at": u.get("created_at", "")
            })

    # Total referral earnings from ledger
    pipeline = [
        {"$match": {"user_id": user_id, "category": "referral", "amount": {"$gt": 0}}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]
    agg = list(db.transactions.aggregate(pipeline))
    total_ref_earnings = agg[0]["total"] if agg else 0.0

    # Build rich referral list for frontend
    formatted_referrals = []
    active_count = 0
    pending_count = 0
    pending_rewards_sum = 0.0

    for r in ref_records:
        raw_phone = r.get("referred_user_phone", "")
        # Mask phone number for privacy (Rule 12: +250 78****123)
        if len(raw_phone) >= 9:
            masked_phone = raw_phone[:6] + "****" + raw_phone[-3:]
        else:
            masked_phone = raw_phone

        status = r.get("status", "PENDING").upper()
        if status in ["PAID", "ELIGIBLE"]:
            active_count += 1
        elif status == "PENDING":
            pending_count += 1
            # Estimate pending reward from VIP 1 starter if unactivated (e.g. 2,500)
            pending_rewards_sum += 2500.0

        vip_lvl = r.get("qualifying_vip_level")
        vip_str = f"VIP {vip_lvl}" if vip_lvl else "None"

        formatted_referrals.append({
            "id": r.get("id"),
            "referredUser": r.get("referred_user_name") or "Apex Investor",
            "phone": masked_phone,
            "rawPhone": raw_phone,
            "joinedDate": (r.get("created_at") or "")[:10],
            "activeVip": vip_str,
            "vipLevel": vip_lvl,
            "bonusAmount": float(r.get("reward_amount", 0.0)),
            "bonusEarned": (status == "PAID"),
            "status": status,  # PENDING, ELIGIBLE, PAID, REJECTED, REVERSED
            "paidAt": r.get("paid_at")
        })

    # VIP referral schedule for reference
    vips = _clean_many(db.vip_packages.find({"is_active": True}, sort=[("level", 1)]))
    reward_schedule = [
        {"level": v["level"], "name": v["name"], "investment": v["investment"], "referral_bonus": v.get("referral_bonus", 0)}
        for v in vips
    ]

    return {
        "success": True,
        "referral_code": ref_code,
        "referral_link": f"https://apexfinancialwealth.com/register?ref={ref_code}",
        "total_earnings": total_ref_earnings,
        "total_referrals": len(formatted_referrals),
        "active_referrals": active_count,
        "pending_referrals": pending_count,
        "pending_rewards": pending_rewards_sum,
        "referrals": formatted_referrals,
        "reward_schedule": reward_schedule
    }


# ══════════════════════════════════════════════════════════════════════════════
# Daily Check-in
# ══════════════════════════════════════════════════════════════════════════════

@app.post("/api/rewards/checkin")
def daily_checkin(body: CheckInRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()
    today_str = datetime.utcnow().strftime("%Y-%m-%d")

    user = db.users.find_one({"id": body.user_id})
    if not user:
        raise HTTPException(404, "User not found")

    if user.get("last_check_in_date") == today_str:
        raise HTTPException(400, "Already claimed check-in reward today")

    settings = get_settings_dict(db)
    reward = float(settings.get("dailyCheckInBonus", 100))
    new_streak = (user.get("check_in_streak") or 0) + 1

    db.users.update_one(
        {"id": body.user_id},
        {"$set": {"last_check_in_date": today_str, "check_in_streak": new_streak},
         "$inc": {"wallet_balance": reward, "total_earned": reward}}
    )

    db.transactions.insert_one({
        "id": f"tx_chk_{uuid.uuid4().hex[:8]}",
        "user_id": body.user_id,
        "date": now[:16].replace("T", " "),
        "type": "Daily Check-in",
        "category": "bonus",
        "amount": reward,
        "fee": 0.0,
        "direction": "credit",
        "status": "Completed",
        "description": f"Day {new_streak} Streak Reward",
        "created_at": now
    })

    # Fetch updated user
    updated = db.users.find_one({"id": body.user_id})
    updated_doc = _clean(dict(updated))
    updated_doc.pop("password_hash", None)

    return {
        "success": True,
        "message": f"Check-in claimed! +{reward:,.0f} RWF added",
        "new_streak": new_streak,
        "user": updated_doc
    }


# ══════════════════════════════════════════════════════════════════════════════
# Admin — Extended Dashboard & Operations APIs
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/admin/stats")
def admin_stats():
    db = get_db()

    total_users = db.users.count_documents({})
    active_users = db.users.count_documents({"status": "active"})
    suspended_users = db.users.count_documents({"status": "suspended"})
    active_vips = db.users.count_documents({"active_vip_level": {"$ne": None}})

    dep_pipeline = [
        {"$match": {"status": "APPROVED"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}, "count": {"$sum": 1}}}
    ]
    dep_agg = list(db.deposits.aggregate(dep_pipeline))
    total_investments = dep_agg[0]["total"] if dep_agg else 0.0
    approved_deposits_count = dep_agg[0]["count"] if dep_agg else 0

    wth_pipeline = [
        {"$match": {"status": "COMPLETED"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}, "fees": {"$sum": "$fee"}, "count": {"$sum": 1}}}
    ]
    wth_agg = list(db.withdrawals.aggregate(wth_pipeline))
    total_withdrawals = wth_agg[0]["total"] if wth_agg else 0.0
    withdrawal_fees = wth_agg[0]["fees"] if wth_agg else 0.0
    completed_withdrawals_count = wth_agg[0]["count"] if wth_agg else 0

    ref_pipeline = [
        {"$match": {"category": "referral"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]
    ref_agg = list(db.transactions.aggregate(ref_pipeline))
    referral_bonuses = ref_agg[0]["total"] if ref_agg else 0.0

    wb_pipeline = [
        {"$match": {"type": "Welcome Bonus"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]
    wb_agg = list(db.transactions.aggregate(wb_pipeline))
    welcome_bonuses = wb_agg[0]["total"] if wb_agg else 0.0

    daily_pipeline = [
        {"$match": {"type": "Daily Earning"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]
    daily_agg = list(db.transactions.aggregate(daily_pipeline))
    daily_earnings_total = daily_agg[0]["total"] if daily_agg else 0.0

    pending_deposits = db.deposits.count_documents({"status": "PENDING"})
    pending_withdrawals = db.withdrawals.count_documents({"status": "PENDING"})
    total_vehicles = db.vehicles.count_documents({})
    total_notifications = db.notifications.count_documents({})

    net_platform_result = total_investments + withdrawal_fees - referral_bonuses - welcome_bonuses - total_withdrawals

    return {
        "success": True,
        "stats": {
            "totalUsers": total_users,
            "activeUsers": active_users,
            "suspendedUsers": suspended_users,
            "activeVips": active_vips,
            "totalInvestments": total_investments,
            "approvedDepositsCount": approved_deposits_count,
            "totalWithdrawals": total_withdrawals,
            "completedWithdrawalsCount": completed_withdrawals_count,
            "withdrawalFees": withdrawal_fees,
            "referralBonusesPaid": referral_bonuses,
            "welcomeBonusesPaid": welcome_bonuses,
            "dailyEarningsPaid": daily_earnings_total,
            "platformNetRevenue": withdrawal_fees,
            "netPlatformResult": net_platform_result,
            "pendingDeposits": pending_deposits,
            "pendingWithdrawals": pending_withdrawals,
            "totalVehicles": total_vehicles,
            "totalNotifications": total_notifications
        }
    }


# ── Users Management ─────────────────────────────────────────────────────────

@app.get("/api/admin/users")
def admin_get_users(
    search: Optional[str] = None,
    status: Optional[str] = None,
    vip_level: Optional[str] = None
):
    db = get_db()
    query = {}

    if status and status != "all":
        query["status"] = status

    if vip_level:
        if vip_level == "none":
            query["active_vip_level"] = None
        elif vip_level.isdigit():
            query["active_vip_level"] = int(vip_level)

    if search:
        search_clean = search.strip()
        query["$or"] = [
            {"phone": {"$regex": search_clean, "$options": "i"}},
            {"full_name": {"$regex": search_clean, "$options": "i"}},
            {"referral_code": {"$regex": search_clean, "$options": "i"}}
        ]

    users = _clean_many(
        db.users.find(query, {"password_hash": 0}, sort=[("created_at", -1)])
    )
    return {"success": True, "users": users}


@app.get("/api/admin/users/{user_id}/details")
def admin_get_user_details(user_id: str):
    db = get_db()
    user = db.users.find_one({"id": user_id}, {"password_hash": 0})
    if not user:
        raise HTTPException(404, "User not found")

    user_doc = _clean(dict(user))

    # User's full history
    deposits = _clean_many(db.deposits.find({"user_id": user_id}, sort=[("submitted_at", -1)]))
    withdrawals = _clean_many(db.withdrawals.find({"user_id": user_id}, sort=[("requested_at", -1)]))
    transactions = _clean_many(db.transactions.find({"user_id": user_id}, sort=[("created_at", -1)]))

    # Referrals invited by this user
    ref_code = user.get("referral_code", "")
    referrals = _clean_many(
        db.users.find(
            {"referred_by": ref_code},
            {"password_hash": 0},
            sort=[("created_at", -1)]
        )
    )

    # VIP history from deposits that were approved
    vip_history = [
        d for d in deposits if d.get("status") == "APPROVED"
    ]

    # Earnings breakdown
    daily_earnings_pipeline = [
        {"$match": {"user_id": user_id, "type": "Daily Earning"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]
    daily_agg = list(db.transactions.aggregate(daily_earnings_pipeline))
    total_daily_earnings = daily_agg[0]["total"] if daily_agg else 0.0

    ref_earnings_pipeline = [
        {"$match": {"user_id": user_id, "category": "referral"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]
    ref_agg = list(db.transactions.aggregate(ref_earnings_pipeline))
    total_ref_earnings = ref_agg[0]["total"] if ref_agg else 0.0

    return {
        "success": True,
        "user": user_doc,
        "deposits": deposits,
        "withdrawals": withdrawals,
        "transactions": transactions,
        "referrals": referrals,
        "vip_history": vip_history,
        "admin_notes": user.get("admin_notes", []),
        "financial_summary": {
            "wallet_balance": user.get("wallet_balance", 0.0),
            "total_earned": user.get("total_earned", 0.0),
            "total_withdrawn": user.get("total_withdrawn", 0.0),
            "daily_earnings": total_daily_earnings,
            "referral_earnings": total_ref_earnings
        }
    }


@app.post("/api/admin/users/{user_id}/status")
def admin_update_user_status(user_id: str, body: UserStatusRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    user = db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(404, "User not found")

    old_status = user.get("status", "active")
    new_status = body.status.lower()

    if new_status not in ["active", "suspended"]:
        raise HTTPException(400, "Status must be 'active' or 'suspended'")

    db.users.update_one(
        {"id": user_id},
        {"$set": {"status": new_status, "status_reason": body.reason, "status_updated_at": now}}
    )

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": f"{new_status.upper()}_USER",
        "entity_type": "user",
        "entity_id": user_id,
        "old_value": old_status,
        "new_value": f"{new_status.upper()} (Reason: {body.reason or 'Administrative update'})",
        "timestamp": now[:19]
    })

    return {"success": True, "message": f"User status updated to {new_status}"}


@app.post("/api/admin/users/{user_id}/notes")
def admin_add_user_note(user_id: str, body: UserNoteRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    if not body.note.strip():
        raise HTTPException(400, "Note content cannot be empty")

    note_obj = {
        "id": f"note_{uuid.uuid4().hex[:6]}",
        "author": body.admin_id,
        "note": body.note.strip(),
        "created_at": now[:16].replace("T", " ")
    }

    db.users.update_one(
        {"id": user_id},
        {"$push": {"admin_notes": note_obj}}
    )

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "ADD_USER_NOTE",
        "entity_type": "user",
        "entity_id": user_id,
        "old_value": "Note added",
        "new_value": body.note.strip(),
        "timestamp": now[:19]
    })

    return {"success": True, "message": "Note added successfully", "note": note_obj}


@app.post("/api/admin/users/adjust-balance")
def adjust_balance(body: AdjustBalanceRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    if not body.reason:
        raise HTTPException(400, "Adjustment reason is mandatory for audit logging")

    user = db.users.find_one({"id": body.user_id})
    if not user:
        raise HTTPException(404, "User not found")

    db.users.update_one(
        {"id": body.user_id},
        {"$inc": {"wallet_balance": body.amount, "total_earned": (body.amount if body.amount > 0 else 0)}}
    )

    db.transactions.insert_one({
        "id": f"tx_adj_{uuid.uuid4().hex[:8]}",
        "user_id": body.user_id,
        "date": now[:16].replace("T", " "),
        "type": "Adjustment",
        "category": "adjustment",
        "amount": body.amount,
        "fee": 0.0,
        "direction": "credit" if body.amount > 0 else "debit",
        "status": "Completed",
        "description": f"Admin balance adjustment: {body.reason}",
        "created_at": now
    })

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "ADJUST_USER_BALANCE",
        "entity_type": "user_wallet",
        "entity_id": body.user_id,
        "old_value": f"Balance: {user.get('wallet_balance', 0):,.0f} RWF",
        "new_value": f"{'+' if body.amount > 0 else ''}{body.amount:,.0f} RWF (Reason: {body.reason})",
        "timestamp": now[:19]
    })

    return {"success": True, "message": f"Balance adjusted by {body.amount:,.0f} RWF"}


# ── VIP Packages Management ──────────────────────────────────────────────────

@app.get("/api/admin/vips")
def admin_get_all_vips():
    db = get_db()
    vips = _clean_many(db.vip_packages.find({}, sort=[("level", 1)]))
    return {"success": True, "vips": vips}


@app.post("/api/admin/vips")
def admin_create_vip(body: VipCreateRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    existing = db.vip_packages.find_one({"level": body.level})
    if existing:
        raise HTTPException(400, f"VIP Level {body.level} already exists")

    daily_fee = round(body.daily_earning * 0.20)
    net_daily_income = body.daily_earning - daily_fee
    total_return = body.daily_earning * (body.duration_days or 180)

    vip_id = f"vip-{body.level}"
    vip_doc = {
        "id": vip_id,
        "level": body.level,
        "name": body.name,
        "tier": body.tier,
        "purpose": body.purpose,
        "investment": body.investment,
        "daily_earning": body.daily_earning,
        "daily_fee": daily_fee,
        "net_daily_income": net_daily_income,
        "referral_bonus": body.referral_bonus,
        "duration_days": body.duration_days or 180,
        "total_return": total_return,
        "badge": body.badge or "PREMIUM",
        "badge_type": body.badge_type or "badge-hot",
        "image": body.image,
        "vehicle_name": body.vehicle_name,
        "vehicle_category": body.vehicle_category or "Fleet Asset",
        "active_count": 0,
        "is_active": body.is_active if body.is_active is not None else True,
        "created_at": now
    }
    db.vip_packages.insert_one(vip_doc)

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "CREATED_VIP",
        "entity_type": "vip_package",
        "entity_id": vip_id,
        "old_value": "None",
        "new_value": f"Created {body.name} (Level {body.level}) — Invest: {body.investment:,.0f} RWF, Daily: {body.daily_earning:,.0f} RWF",
        "timestamp": now[:19]
    })

    return {"success": True, "message": f"{body.name} created successfully", "vip": _clean(vip_doc)}


@app.put("/api/admin/vips/{vip_id}")
def admin_update_vip(vip_id: str, body: VipUpdateRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    vip = db.vip_packages.find_one({"id": vip_id})
    if not vip:
        raise HTTPException(404, "VIP package not found")

    update_fields = {}
    if body.name is not None: update_fields["name"] = body.name
    if body.tier is not None: update_fields["tier"] = body.tier
    if body.purpose is not None: update_fields["purpose"] = body.purpose
    if body.investment is not None: update_fields["investment"] = body.investment
    if body.referral_bonus is not None: update_fields["referral_bonus"] = body.referral_bonus
    if body.duration_days is not None: update_fields["duration_days"] = body.duration_days
    if body.vehicle_name is not None: update_fields["vehicle_name"] = body.vehicle_name
    if body.vehicle_category is not None: update_fields["vehicle_category"] = body.vehicle_category
    if body.image is not None: update_fields["image"] = body.image
    if body.badge is not None: update_fields["badge"] = body.badge
    if body.badge_type is not None: update_fields["badge_type"] = body.badge_type
    if body.is_active is not None: update_fields["is_active"] = body.is_active

    # Recalculate daily earnings & fees if daily_earning or duration changed
    daily_earning = body.daily_earning if body.daily_earning is not None else vip.get("daily_earning", 0)
    duration = body.duration_days if body.duration_days is not None else vip.get("duration_days", 180)

    if body.daily_earning is not None or body.duration_days is not None:
        update_fields["daily_earning"] = daily_earning
        update_fields["daily_fee"] = round(daily_earning * 0.20)
        update_fields["net_daily_income"] = daily_earning - round(daily_earning * 0.20)
        update_fields["total_return"] = daily_earning * duration

    db.vip_packages.update_one({"id": vip_id}, {"$set": update_fields})

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "CHANGED_VIP_PRICE",
        "entity_type": "vip_package",
        "entity_id": vip_id,
        "old_value": f"Daily: {vip.get('daily_earning', 0):,.0f} RWF, Invest: {vip.get('investment', 0):,.0f} RWF",
        "new_value": str(update_fields),
        "timestamp": now[:19]
    })

    return {"success": True, "message": f"VIP package {vip_id} updated successfully"}


@app.post("/api/admin/vips/{vip_id}/toggle-status")
def admin_toggle_vip_status(vip_id: str, body: DepositActionRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    vip = db.vip_packages.find_one({"id": vip_id})
    if not vip:
        raise HTTPException(404, "VIP package not found")

    new_active = not vip.get("is_active", True)
    db.vip_packages.update_one({"id": vip_id}, {"$set": {"is_active": new_active}})

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "TOGGLED_VIP_STATUS",
        "entity_type": "vip_package",
        "entity_id": vip_id,
        "old_value": f"is_active: {vip.get('is_active', True)}",
        "new_value": f"is_active: {new_active}",
        "timestamp": now[:19]
    })

    return {"success": True, "message": f"VIP status updated to {'Active' if new_active else 'Disabled'}", "is_active": new_active}


# ── Vehicle Fleet Management ─────────────────────────────────────────────────

@app.get("/api/admin/vehicles")
def admin_get_vehicles():
    db = get_db()
    vehicles = _clean_many(db.vehicles.find({}, sort=[("created_at", 1)]))
    return {"success": True, "vehicles": vehicles}


@app.post("/api/admin/vehicles")
def admin_create_vehicle(body: VehicleCreateRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    veh_id = f"veh_{uuid.uuid4().hex[:8]}"
    veh_doc = {
        "id": veh_id,
        "name": body.name,
        "category": body.category,
        "image": body.image,
        "description": body.description,
        "units": body.units or 10,
        "status": body.status or "Active",
        "created_at": now
    }
    db.vehicles.insert_one(veh_doc)

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "ADDED_VEHICLE",
        "entity_type": "vehicle",
        "entity_id": veh_id,
        "old_value": "None",
        "new_value": f"{body.name} ({body.category})",
        "timestamp": now[:19]
    })

    return {"success": True, "message": "Vehicle added successfully", "vehicle": _clean(veh_doc)}


@app.put("/api/admin/vehicles/{veh_id}")
def admin_update_vehicle(veh_id: str, body: VehicleUpdateRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    veh = db.vehicles.find_one({"id": veh_id})
    if not veh:
        raise HTTPException(404, "Vehicle not found")

    update_fields = {}
    if body.name is not None: update_fields["name"] = body.name
    if body.category is not None: update_fields["category"] = body.category
    if body.image is not None: update_fields["image"] = body.image
    if body.description is not None: update_fields["description"] = body.description
    if body.units is not None: update_fields["units"] = body.units
    if body.status is not None: update_fields["status"] = body.status

    db.vehicles.update_one({"id": veh_id}, {"$set": update_fields})

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "UPDATED_VEHICLE",
        "entity_type": "vehicle",
        "entity_id": veh_id,
        "old_value": str(veh.get("name")),
        "new_value": str(update_fields),
        "timestamp": now[:19]
    })

    return {"success": True, "message": "Vehicle updated successfully"}


@app.delete("/api/admin/vehicles/{veh_id}")
def admin_delete_vehicle(veh_id: str, admin_id: Optional[str] = "adm_admin"):
    db = get_db()
    now = datetime.utcnow().isoformat()

    veh = db.vehicles.find_one({"id": veh_id})
    if not veh:
        raise HTTPException(404, "Vehicle not found")

    # Safety check: prevent deleting if referenced by any VIP package
    matching_vip = db.vip_packages.find_one({"vehicle_name": veh["name"], "is_active": True})
    if matching_vip:
        raise HTTPException(
            400,
            f"Cannot delete vehicle '{veh['name']}' because it is assigned to active {matching_vip['name']}. Please edit or replace the VIP plan's vehicle first."
        )

    db.vehicles.delete_one({"id": veh_id})

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": admin_id,
        "admin_name": "Administrator",
        "action": "DELETED_VEHICLE",
        "entity_type": "vehicle",
        "entity_id": veh_id,
        "old_value": veh["name"],
        "new_value": "DELETED",
        "timestamp": now[:19]
    })

    return {"success": True, "message": f"Vehicle {veh['name']} deleted successfully"}


# ── Daily Earnings Engine ────────────────────────────────────────────────────

@app.get("/api/admin/earnings")
def admin_get_earnings():
    db = get_db()
    earnings = _clean_many(
        db.transactions.find(
            {"type": "Daily Earning"},
            sort=[("created_at", -1)],
            limit=300
        )
    )
    return {"success": True, "earnings": earnings}


@app.post("/api/admin/earnings/process-daily")
def admin_process_daily_earnings(body: ProcessDailyEarningsRequest):
    """
    Process and distribute daily earnings for all active VIP users.
    Enforces atomic idempotency: will not credit duplicate daily returns for the same day.
    """
    db = get_db()
    now = datetime.utcnow().isoformat()
    today_str = datetime.utcnow().strftime("%Y-%m-%d")

    # Fetch all active users with VIP
    active_users = list(db.users.find({"active_vip_level": {"$ne": None}, "status": "active"}))
    vips_map = {v["level"]: v for v in db.vip_packages.find({})}

    processed_count = 0
    skipped_count = 0
    total_distributed = 0.0

    for u in active_users:
        user_id = u["id"]
        vip_level = u.get("active_vip_level")
        vip = vips_map.get(vip_level)
        if not vip:
            skipped_count += 1
            continue

        # Check if already credited for today in daily_earnings_log
        already_credited = db.daily_earnings_log.find_one({"user_id": user_id, "date": today_str})
        if already_credited:
            skipped_count += 1
            continue

        earning_amount = float(vip.get("net_daily_income") or (vip.get("daily_earning", 0) * 0.8))

        # Credit wallet and record in log
        db.users.update_one(
            {"id": user_id},
            {"$inc": {"wallet_balance": earning_amount, "total_earned": earning_amount}}
        )

        db.daily_earnings_log.insert_one({
            "id": f"earn_{uuid.uuid4().hex[:8]}",
            "user_id": user_id,
            "user_phone": u.get("phone"),
            "vip_level": vip_level,
            "vip_name": vip.get("name"),
            "amount": earning_amount,
            "date": today_str,
            "processed_at": now
        })

        db.transactions.insert_one({
            "id": f"tx_earn_{uuid.uuid4().hex[:8]}",
            "user_id": user_id,
            "date": now[:16].replace("T", " "),
            "type": "Daily Earning",
            "category": "earning",
            "amount": earning_amount,
            "fee": float(vip.get("daily_fee", 0)),
            "direction": "credit",
            "status": "Completed",
            "description": f"Daily return payout for {vip.get('name')} ({vip.get('vehicle_name')})",
            "created_at": now
        })

        processed_count += 1
        total_distributed += earning_amount

    # Record audit log
    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "PROCESSED_DAILY_EARNINGS",
        "entity_type": "earnings_engine",
        "entity_id": today_str,
        "old_value": "Scheduled",
        "new_value": f"Distributed {total_distributed:,.0f} RWF across {processed_count} investors (Skipped {skipped_count})",
        "timestamp": now[:19]
    })

    return {
        "success": True,
        "message": f"Daily earnings distributed: {processed_count} users credited with {total_distributed:,.0f} RWF ({skipped_count} skipped/already credited)",
        "processed_count": processed_count,
        "skipped_count": skipped_count,
        "total_distributed": total_distributed
    }


# ── Referrals & Bonuses ──────────────────────────────────────────────────────

@app.get("/api/admin/referrals")
def admin_get_all_referrals():
    db = get_db()
    # 1. Fetch from referrals collection
    ref_records = list(db.referrals.find({}, sort=[("created_at", -1)]))

    # Fallback to users if referrals collection is empty
    if not ref_records:
        referred_users = list(
            db.users.find(
                {"referred_by": {"$ne": None}},
                {"password_hash": 0},
                sort=[("created_at", -1)]
            )
        )
        ref_codes = list(set([u.get("referred_by") for u in referred_users if u.get("referred_by")]))
        referrers = {r.get("referral_code"): r for r in db.users.find({"referral_code": {"$in": ref_codes}})}

        for u in referred_users:
            ref_code = u.get("referred_by")
            referrer = referrers.get(ref_code)
            ref_records.append({
                "id": f"ref_{u['id']}",
                "referrer_user_id": referrer.get("id") if referrer else "Unknown",
                "referrer_phone": referrer.get("phone") if referrer else "N/A",
                "referrer_name": referrer.get("full_name") if referrer else "N/A",
                "referral_code": ref_code,
                "referred_user_id": u["id"],
                "referred_user_phone": u.get("phone"),
                "referred_user_name": u.get("full_name"),
                "qualifying_vip_level": u.get("active_vip_level"),
                "reward_amount": 0.0,
                "status": "PAID" if u.get("active_vip_level") else "PENDING",
                "created_at": u.get("created_at", "")[:10]
            })

    results = []
    total_rewards_paid = 0.0
    qualified_count = 0
    pending_count = 0

    for r in ref_records:
        st = (r.get("status") or "PENDING").upper()
        amt = float(r.get("reward_amount", 0.0))
        if st in ["PAID", "ELIGIBLE"]:
            qualified_count += 1
            if st == "PAID":
                total_rewards_paid += amt
        elif st == "PENDING":
            pending_count += 1

        results.append({
            "id": r.get("id"),
            "referrer_id": r.get("referrer_user_id"),
            "referrer_phone": r.get("referrer_phone") or "N/A",
            "referrer_name": r.get("referrer_name") or "N/A",
            "referral_code": r.get("referral_code"),
            "referred_user_id": r.get("referred_user_id"),
            "referred_user_phone": r.get("referred_user_phone") or "N/A",
            "referred_user_name": r.get("referred_user_name") or "N/A",
            "active_vip_level": r.get("qualifying_vip_level"),
            "reward_amount": amt,
            "status": st,
            "joined_date": (r.get("created_at") or "")[:10],
            "paid_at": (r.get("paid_at") or "")[:10]
        })

    # Total referral rewards paid across system from ledger
    ledger_agg = list(db.transactions.aggregate([
        {"$match": {"category": "referral", "amount": {"$gt": 0}}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]))
    if ledger_agg:
        total_rewards_paid = ledger_agg[0]["total"]

    return {
        "success": True,
        "total_referrals": len(results),
        "qualified_count": qualified_count,
        "pending_count": pending_count,
        "total_rewards_paid": total_rewards_paid,
        "referrals": results
    }


@app.post("/api/admin/referrals/{ref_id}/adjust")
def admin_adjust_referral(ref_id: str, body: ReferralAdjustRequest):
    """
    Admin can adjust status (PAID, REVERSED, REJECTED, ELIGIBLE) and referral reward money.
    Maintains financial ledger balance integrity and audit trails.
    """
    db = get_db()
    now = datetime.utcnow().isoformat()

    ref = db.referrals.find_one({"id": ref_id})
    if not ref:
        ref = db.referrals.find_one({"referred_user_id": ref_id})
    if not ref:
        raise HTTPException(404, "Referral record not found")

    old_status = ref.get("status", "PENDING").upper()
    old_amount = float(ref.get("reward_amount", 0.0))
    new_status = (body.status or old_status).upper()
    new_amount = float(body.reward_amount if body.reward_amount is not None else old_amount)

    update_fields = {"status": new_status, "reward_amount": new_amount}

    # Case 1: Manual Approval / Payout (from PENDING/ELIGIBLE to PAID)
    if new_status == "PAID" and old_status != "PAID":
        if new_amount > 0:
            db.users.update_one(
                {"id": ref["referrer_user_id"]},
                {"$inc": {"wallet_balance": new_amount, "total_earned": new_amount}}
            )
            tx_id = f"tx_ref_adm_{uuid.uuid4().hex[:8]}"
            db.transactions.insert_one({
                "id": tx_id,
                "user_id": ref["referrer_user_id"],
                "date": now[:16].replace("T", " "),
                "type": "Referral Bonus",
                "category": "referral",
                "amount": new_amount,
                "fee": 0.0,
                "direction": "credit",
                "status": "Completed",
                "description": f"Admin manual approval of referral reward ({body.reason or 'Admin adjustment'})",
                "created_at": now
            })
            update_fields["reward_transaction_id"] = tx_id
            update_fields["paid_at"] = now

    # Case 2: Reversing a previously PAID reward (PAID -> REVERSED)
    elif new_status == "REVERSED" and old_status == "PAID":
        if old_amount > 0:
            db.users.update_one(
                {"id": ref["referrer_user_id"]},
                {"$inc": {"wallet_balance": -old_amount, "total_earned": -old_amount}}
            )
            tx_id = f"tx_ref_rev_{uuid.uuid4().hex[:8]}"
            db.transactions.insert_one({
                "id": tx_id,
                "user_id": ref["referrer_user_id"],
                "date": now[:16].replace("T", " "),
                "type": "Referral Reversal",
                "category": "referral",
                "amount": -old_amount,
                "fee": 0.0,
                "direction": "debit",
                "status": "Completed",
                "description": f"Referral reward reversal ({body.reason or 'Admin adjustment'})",
                "created_at": now
            })
            update_fields["reversed_at"] = now

    # Case 3: Amount adjustment for an already PAID reward
    elif new_status == "PAID" and old_status == "PAID" and new_amount != old_amount:
        diff = new_amount - old_amount
        db.users.update_one(
            {"id": ref["referrer_user_id"]},
            {"$inc": {"wallet_balance": diff, "total_earned": diff}}
        )
        tx_id = f"tx_ref_adj_{uuid.uuid4().hex[:8]}"
        db.transactions.insert_one({
            "id": tx_id,
            "user_id": ref["referrer_user_id"],
            "date": now[:16].replace("T", " "),
            "type": "Referral Bonus Adjustment",
            "category": "referral",
            "amount": diff,
            "fee": 0.0,
            "direction": "credit" if diff > 0 else "debit",
            "status": "Completed",
            "description": f"Referral reward adjusted from {old_amount:,.0f} to {new_amount:,.0f} RWF ({body.reason or 'Admin correction'})",
            "created_at": now
        })

    db.referrals.update_one({"id": ref["id"]}, {"$set": update_fields})

    # Admin Audit Log (Rule 19)
    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "ADJUST_REFERRAL",
        "entity_type": "referral",
        "entity_id": ref["id"],
        "old_value": f"Status: {old_status}, Amount: {old_amount:,.0f} RWF",
        "new_value": f"Status: {new_status}, Amount: {new_amount:,.0f} RWF (Reason: {body.reason or 'Admin edit'})",
        "timestamp": now[:19]
    })

    return {"success": True, "message": f"Referral {ref['id']} updated to {new_status} with reward {new_amount:,.0f} RWF"}


@app.put("/api/admin/vip-packages/{level}/referral-bonus")
def admin_update_vip_referral_bonus(level: int, body: ReferralRewardUpdateRequest):
    """
    Update configured referral bonus money for a VIP level (Rule 8 & 19).
    """
    db = get_db()
    now = datetime.utcnow().isoformat()

    vip = db.vip_packages.find_one({"level": level})
    if not vip:
        raise HTTPException(404, f"VIP level {level} not found")

    old_bonus = vip.get("referral_bonus", 0)
    db.vip_packages.update_one(
        {"level": level},
        {"$set": {"referral_bonus": body.referral_bonus}}
    )

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "UPDATE_VIP_REFERRAL_BONUS",
        "entity_type": "vip_package",
        "entity_id": f"vip-{level}",
        "old_value": f"Referral Bonus: {old_bonus:,.0f} RWF",
        "new_value": f"Referral Bonus: {body.referral_bonus:,.0f} RWF",
        "timestamp": now[:19]
    })

    return {"success": True, "message": f"VIP {level} referral reward updated to {body.referral_bonus:,.0f} RWF"}


@app.get("/api/admin/bonuses")
def admin_get_bonuses():
    db = get_db()
    settings = get_settings_dict(db)

    wb_pipeline = [
        {"$match": {"type": "Welcome Bonus"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}, "count": {"$sum": 1}}}
    ]
    wb_agg = list(db.transactions.aggregate(wb_pipeline))

    chk_pipeline = [
        {"$match": {"type": "Daily Check-in"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}, "count": {"$sum": 1}}}
    ]
    chk_agg = list(db.transactions.aggregate(chk_pipeline))

    ref_pipeline = [
        {"$match": {"category": "referral"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}, "count": {"$sum": 1}}}
    ]
    ref_agg = list(db.transactions.aggregate(ref_pipeline))

    return {
        "success": True,
        "bonuses": {
            "welcomeBonus": float(settings.get("welcomeBonus", 500)),
            "welcomeBonusesTotal": wb_agg[0]["total"] if wb_agg else 0.0,
            "welcomeBonusesCount": wb_agg[0]["count"] if wb_agg else 0,
            "dailyCheckInBonus": float(settings.get("dailyCheckInBonus", 100)),
            "dailyCheckInsTotal": chk_agg[0]["total"] if chk_agg else 0.0,
            "dailyCheckInsCount": chk_agg[0]["count"] if chk_agg else 0,
            "referralRewardEnabled": settings.get("referralRewardEnabled", "true") == "true",
            "referralRewardsTotal": ref_agg[0]["total"] if ref_agg else 0.0,
            "referralRewardsCount": ref_agg[0]["count"] if ref_agg else 0
        }
    }


# ── Transactions Ledger ──────────────────────────────────────────────────────

@app.get("/api/admin/transactions")
def admin_get_transactions(
    category: Optional[str] = None,
    type: Optional[str] = None,
    direction: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 150
):
    db = get_db()
    query = {}

    if category and category != "all": query["category"] = category
    if type and type != "all": query["type"] = type
    if direction and direction != "all": query["direction"] = direction
    if status and status != "all": query["status"] = status

    if search:
        search_clean = search.strip()
        query["$or"] = [
            {"id": {"$regex": search_clean, "$options": "i"}},
            {"description": {"$regex": search_clean, "$options": "i"}},
            {"user_id": {"$regex": search_clean, "$options": "i"}}
        ]

    txs = _clean_many(db.transactions.find(query, sort=[("created_at", -1)], limit=limit))
    return {"success": True, "transactions": txs}


# ── Reports ──────────────────────────────────────────────────────────────────

@app.get("/api/admin/reports")
def admin_get_reports():
    db = get_db()

    # User breakdown
    total_users = db.users.count_documents({})
    active_users = db.users.count_documents({"status": "active"})
    suspended_users = db.users.count_documents({"status": "suspended"})

    # VIP breakdown
    vip_pipeline = [
        {"$match": {"active_vip_level": {"$ne": None}}},
        {"$group": {"_id": "$active_vip_level", "count": {"$sum": 1}}}
    ]
    vip_distribution = {doc["_id"]: doc["count"] for doc in db.users.aggregate(vip_pipeline)}

    # Financial aggregations
    dep_pipeline = [
        {"$group": {
            "_id": "$status",
            "total": {"$sum": "$amount"},
            "count": {"$sum": 1}
        }}
    ]
    dep_summary = {doc["_id"]: {"total": doc["total"], "count": doc["count"]} for doc in db.deposits.aggregate(dep_pipeline)}

    wth_pipeline = [
        {"$group": {
            "_id": "$status",
            "total": {"$sum": "$amount"},
            "fees": {"$sum": "$fee"},
            "count": {"$sum": 1}
        }}
    ]
    wth_summary = {doc["_id"]: {"total": doc["total"], "fees": doc.get("fees", 0), "count": doc["count"]} for doc in db.withdrawals.aggregate(wth_pipeline)}

    # Bonuses summary
    ref_agg = list(db.transactions.aggregate([{"$match": {"category": "referral"}}, {"$group": {"_id": None, "total": {"$sum": "$amount"}}}]))
    ref_total = ref_agg[0]["total"] if ref_agg else 0.0

    wb_agg = list(db.transactions.aggregate([{"$match": {"type": "Welcome Bonus"}}, {"$group": {"_id": None, "total": {"$sum": "$amount"}}}]))
    wb_total = wb_agg[0]["total"] if wb_agg else 0.0

    total_deposits_approved = dep_summary.get("APPROVED", {}).get("total", 0.0)
    total_withdrawals_completed = wth_summary.get("COMPLETED", {}).get("total", 0.0)
    total_withdrawal_fees = wth_summary.get("COMPLETED", {}).get("fees", 0.0)

    net_result = total_deposits_approved + total_withdrawal_fees - total_withdrawals_completed - ref_total - wb_total

    return {
        "success": True,
        "reports": {
            "users": {
                "total": total_users,
                "active": active_users,
                "suspended": suspended_users
            },
            "vip_distribution": vip_distribution,
            "deposits": dep_summary,
            "withdrawals": wth_summary,
            "financial_summary": {
                "total_deposits": total_deposits_approved,
                "total_withdrawals": total_withdrawals_completed,
                "withdrawal_fees_collected": total_withdrawal_fees,
                "referral_rewards_paid": ref_total,
                "welcome_bonuses_paid": wb_total,
                "net_platform_result": net_result
            }
        }
    }


# ── Notifications ────────────────────────────────────────────────────────────

@app.get("/api/admin/notifications")
def admin_get_notifications():
    db = get_db()
    notifications = _clean_many(db.notifications.find({}, sort=[("created_at", -1)], limit=100))
    return {"success": True, "notifications": notifications}


@app.post("/api/admin/notifications")
def admin_broadcast_notification(body: NotificationBroadcastRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    if not body.title or not body.message:
        raise HTTPException(400, "Title and message are required")

    notif_id = f"notif_{uuid.uuid4().hex[:8]}"
    notif_doc = {
        "id": notif_id,
        "title": body.title.strip(),
        "message": body.message.strip(),
        "audience": body.audience,
        "specific_vip": body.specific_vip,
        "created_by": body.admin_id,
        "created_at": now[:16].replace("T", " "),
        "status": "SENT"
    }
    db.notifications.insert_one(notif_doc)

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "BROADCAST_NOTIFICATION",
        "entity_type": "notification",
        "entity_id": notif_id,
        "old_value": "None",
        "new_value": f"Broadcasted '{body.title}' to audience: {body.audience}",
        "timestamp": now[:19]
    })

    return {"success": True, "message": "Notification broadcasted successfully", "notification": _clean(notif_doc)}


@app.get("/api/notifications")
def get_user_notifications():
    db = get_db()
    notifications = _clean_many(db.notifications.find({}, sort=[("created_at", -1)], limit=20))
    return {"success": True, "notifications": notifications}


# ── Admin User Management ────────────────────────────────────────────────────

@app.get("/api/admin/administrators")
def admin_get_admins():
    db = get_db()
    admins = _clean_many(
        db.users.find(
            {"role": {"$in": ["admin", "super_admin", "finance_admin", "support_admin", "content_admin", "auditor"]}},
            {"password_hash": 0},
            sort=[("created_at", 1)]
        )
    )
    return {"success": True, "administrators": admins}


@app.post("/api/admin/administrators")
def admin_create_admin(body: AdminCreateRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    phone = body.phone.strip()
    if phone.startswith("+250"):
        phone = phone[4:]
    elif phone.startswith("250"):
        phone = phone[3:]
    phone = phone.lstrip("0")
    formatted_phone = f"+250{phone}"

    existing = db.users.find_one({"phone": formatted_phone})
    if existing:
        raise HTTPException(400, "User with this phone number already exists")

    new_admin_id = f"adm_{uuid.uuid4().hex[:8]}"
    admin_doc = {
        "id": new_admin_id,
        "full_name": body.full_name.strip(),
        "phone": formatted_phone,
        "password_hash": hash_password(body.password),
        "referral_code": "AFW" + uuid.uuid4().hex[:5].upper(),
        "referred_by": None,
        "role": body.role or "admin",
        "wallet_balance": 0.0,
        "total_earned": 0.0,
        "total_withdrawn": 0.0,
        "active_vip_id": None,
        "active_vip_level": None,
        "vip_activated_at": None,
        "check_in_streak": 0,
        "last_check_in_date": None,
        "status": "active",
        "created_at": now
    }
    db.users.insert_one(admin_doc)

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Super Admin",
        "action": "CREATED_ADMINISTRATOR",
        "entity_type": "admin_account",
        "entity_id": new_admin_id,
        "old_value": "None",
        "new_value": f"Created {body.full_name} ({formatted_phone}) with role: {body.role}",
        "timestamp": now[:19]
    })

    return {"success": True, "message": f"Administrator {body.full_name} created successfully"}


@app.put("/api/admin/administrators/{admin_id}")
def admin_update_admin(admin_id: str, body: AdminUpdateRequest):
    db = get_db()
    now = datetime.utcnow().isoformat()

    admin_user = db.users.find_one({"id": admin_id})
    if not admin_user:
        raise HTTPException(404, "Administrator not found")

    update_fields = {}
    if body.full_name is not None: update_fields["full_name"] = body.full_name
    if body.role is not None: update_fields["role"] = body.role
    if body.status is not None: update_fields["status"] = body.status
    if body.password: update_fields["password_hash"] = hash_password(body.password)

    db.users.update_one({"id": admin_id}, {"$set": update_fields})

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Super Admin",
        "action": "UPDATED_ADMINISTRATOR",
        "entity_type": "admin_account",
        "entity_id": admin_id,
        "old_value": f"Role: {admin_user.get('role')}, Status: {admin_user.get('status')}",
        "new_value": str(update_fields),
        "timestamp": now[:19]
    })

    return {"success": True, "message": "Administrator updated successfully"}


# ── Audit Logs ───────────────────────────────────────────────────────────────

@app.get("/api/admin/audit-logs")
def admin_audit_logs(entity_type: Optional[str] = None, search: Optional[str] = None):
    db = get_db()
    query = {}
    if entity_type and entity_type != "all":
        query["entity_type"] = entity_type

    if search:
        search_clean = search.strip()
        query["$or"] = [
            {"action": {"$regex": search_clean, "$options": "i"}},
            {"entity_id": {"$regex": search_clean, "$options": "i"}},
            {"new_value": {"$regex": search_clean, "$options": "i"}},
            {"admin_name": {"$regex": search_clean, "$options": "i"}}
        ]

    logs = _clean_many(db.admin_audit_logs.find(query, sort=[("timestamp", -1)], limit=300))
    return {"success": True, "audit_logs": logs}


# ── Upload ───────────────────────────────────────────────────────────────────

@app.post("/api/upload")
def upload_asset(body: UploadRequest):
    cloudinary_key = os.getenv("CLOUDINARY_API_KEY", "")
    return {
        "success": True,
        "secure_url": body.image_data or "",
        "cloudinary_key": cloudinary_key,
        "cloudinary_cloud_name": os.getenv("CLOUDINARY_CLOUD_NAME", "")
    }
