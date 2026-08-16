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

class UpdateSettingsRequest(BaseModel):
    settings: dict
    admin_id: Optional[str] = "adm_admin"

class UploadRequest(BaseModel):
    image_data: Optional[str] = None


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
    formatted_phone = phone if phone.startswith("+250") else f"+250{phone.lstrip('0')}"

    if db.users.find_one({"phone": formatted_phone}):
        raise HTTPException(400, "Phone number is already registered")

    # Validate referrer
    ref_code_input = (body.referral_code or "").strip().upper()
    valid_referrer = None
    if ref_code_input:
        if db.users.find_one({"referral_code": ref_code_input}):
            valid_referrer = ref_code_input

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
    formatted_phone = phone if phone.startswith("+250") else f"+250{phone.lstrip('0')}"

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

    # 4. Referral bonus to referrer
    user = db.users.find_one({"id": dep["user_id"]})
    referred_by = user.get("referred_by") if user else None
    if referred_by:
        referrer = db.users.find_one({"referral_code": referred_by})
        if referrer:
            ref_bonus = float(vip.get("referral_bonus", 0))
            db.users.update_one(
                {"id": referrer["id"]},
                {"$inc": {"wallet_balance": ref_bonus, "total_earned": ref_bonus}}
            )
            db.transactions.insert_one({
                "id": f"tx_ref_{uuid.uuid4().hex[:8]}",
                "user_id": referrer["id"],
                "date": now[:16].replace("T", " "),
                "type": "Referral Bonus",
                "category": "referral",
                "amount": ref_bonus,
                "fee": 0.0,
                "direction": "credit",
                "status": "Completed",
                "description": f"Referral reward for friend activating {vip['name']}",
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
    invited_cursor = db.users.find(
        {"referred_by": ref_code},
        {"id": 1, "full_name": 1, "phone": 1, "active_vip_level": 1, "created_at": 1}
    )
    invited = _clean_many(invited_cursor)

    # Total referral earnings
    pipeline = [
        {"$match": {"user_id": user_id, "category": "referral"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]
    agg = list(db.transactions.aggregate(pipeline))
    total_ref_earnings = agg[0]["total"] if agg else 0.0

    return {
        "success": True,
        "referral_code": ref_code,
        "referral_link": f"https://apexfinancialwealth.com/register?ref={ref_code}",
        "total_earnings": total_ref_earnings,
        "invited_users": invited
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
# Admin — Stats, Users, Audit Logs, Balance Adjustment
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/admin/stats")
def admin_stats():
    db = get_db()

    total_users = db.users.count_documents({})
    active_vips = db.users.count_documents({"active_vip_level": {"$ne": None}})

    dep_pipeline = [
        {"$match": {"status": "APPROVED"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]
    dep_agg = list(db.deposits.aggregate(dep_pipeline))
    total_investments = dep_agg[0]["total"] if dep_agg else 0.0

    wth_pipeline = [
        {"$match": {"status": "COMPLETED"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}, "fees": {"$sum": "$fee"}}}
    ]
    wth_agg = list(db.withdrawals.aggregate(wth_pipeline))
    total_withdrawals = wth_agg[0]["total"] if wth_agg else 0.0
    withdrawal_fees = wth_agg[0]["fees"] if wth_agg else 0.0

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

    pending_deposits = db.deposits.count_documents({"status": "PENDING"})
    pending_withdrawals = db.withdrawals.count_documents({"status": "PENDING"})

    return {
        "success": True,
        "stats": {
            "totalUsers": total_users,
            "activeVips": active_vips,
            "totalInvestments": total_investments,
            "totalWithdrawals": total_withdrawals,
            "withdrawalFees": withdrawal_fees,
            "referralBonusesPaid": referral_bonuses,
            "welcomeBonusesPaid": welcome_bonuses,
            "platformNetRevenue": withdrawal_fees,
            "pendingDeposits": pending_deposits,
            "pendingWithdrawals": pending_withdrawals
        }
    }


@app.get("/api/admin/users")
def admin_get_users():
    db = get_db()
    users = _clean_many(
        db.users.find(
            {},
            {"password_hash": 0},
            sort=[("created_at", -1)]
        )
    )
    return {"success": True, "users": users}


@app.get("/api/admin/audit-logs")
def admin_audit_logs():
    db = get_db()
    logs = _clean_many(db.admin_audit_logs.find({}, sort=[("timestamp", -1)], limit=200))
    return {"success": True, "audit_logs": logs}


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
        {"$inc": {"wallet_balance": body.amount}}
    )

    db.admin_audit_logs.insert_one({
        "id": f"aud_{uuid.uuid4().hex[:8]}",
        "admin_id": body.admin_id,
        "admin_name": "Administrator",
        "action": "ADJUST_USER_BALANCE",
        "entity_type": "user_wallet",
        "entity_id": body.user_id,
        "old_value": "Manual adjustment",
        "new_value": f"{'+' if body.amount > 0 else ''}{body.amount:,.0f} RWF ({body.reason})",
        "timestamp": now[:19]
    })

    return {"success": True, "message": f"Balance adjusted by {body.amount:,.0f} RWF"}


# ══════════════════════════════════════════════════════════════════════════════
# Upload (Cloudinary placeholder — returns key for direct browser upload)
# ══════════════════════════════════════════════════════════════════════════════

@app.post("/api/upload")
def upload_asset(body: UploadRequest):
    cloudinary_key = os.getenv("CLOUDINARY_API_KEY", "")
    return {
        "success": True,
        "secure_url": body.image_data or "",
        "cloudinary_key": cloudinary_key,
        "cloudinary_cloud_name": os.getenv("CLOUDINARY_CLOUD_NAME", "")
    }
