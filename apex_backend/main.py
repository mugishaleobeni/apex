"""
Apex Financial Wealth — FastAPI Backend (MongoDB Atlas)
Database: apex_wealth @ mongodb+srv://...@apex.8nlszhi.mongodb.net
Cloudinary Key: lQkpLZmthjXKYgB7EGrFhFlxo5g
"""

import os
import uuid
from datetime import datetime
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

from db import init_db, get_db, hash_password, verify_password, get_settings_dict

load_dotenv()

CLOUDINARY_API_KEY = os.getenv("CLOUDINARY_API_KEY", "lQkpLZmthjXKYgB7EGrFhFlxo5g")

# ─── App Init ────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Apex Financial Wealth API",
    description="Vehicle fleet asset investment platform — Rwanda. MongoDB Atlas backend.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    init_db()

# ─── Helpers ─────────────────────────────────────────────────────────────────

def _strip_mongo_id(doc: dict) -> dict:
    """Remove MongoDB internal _id to keep JSON responses clean."""
    if doc and "_id" in doc:
        doc.pop("_id")
    return doc

def _strip_ids(docs: list) -> list:
    return [_strip_mongo_id(d) for d in docs]

def _now() -> str:
    return datetime.utcnow().isoformat()

def _new_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:10]}"

# ─── Request Schemas ─────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    full_name: str = ""
    phone: str
    password: str
    confirm_password: str
    referral_code: Optional[str] = None

class LoginRequest(BaseModel):
    phone: str
    password: str

class DepositRequest(BaseModel):
    user_id: str
    vip_id: str
    payment_message: str
    screenshot_url: Optional[str] = None

class WithdrawalRequest(BaseModel):
    user_id: str
    amount: float
    payout_phone: str

class AdminActionRequest(BaseModel):
    admin_id: Optional[str] = "adm_kigali_01"
    reason: Optional[str] = ""

class CheckInRequest(BaseModel):
    user_id: str

class SettingsUpdateRequest(BaseModel):
    settings: dict
    admin_id: Optional[str] = "adm_kigali_01"

class AdjustBalanceRequest(BaseModel):
    user_id: str
    amount: float
    reason: str
    admin_id: Optional[str] = "adm_kigali_01"

# ─── Health ───────────────────────────────────────────────────────────────────

@app.get("/")
@app.get("/api")
@app.get("/api/health")
def health():
    return {
        "platform": "Apex Financial Wealth",
        "version": "2.0.0",
        "database": "MongoDB Atlas",
        "currency": "RWF",
        "status": "online",
        "timestamp": _now(),
    }

# ─── VIP Packages ─────────────────────────────────────────────────────────────

@app.get("/api/vips")
def get_vips():
    db = get_db()
    vips = list(db.vip_packages.find({"is_active": True}).sort("level", 1))
    return {"success": True, "vips": _strip_ids(vips)}

# ─── Settings ─────────────────────────────────────────────────────────────────

@app.get("/api/settings")
def get_settings():
    db = get_db()
    return {"success": True, "settings": get_settings_dict(db)}

@app.post("/api/settings")
def update_settings(payload: SettingsUpdateRequest):
    db = get_db()
    for k, v in payload.settings.items():
        db.system_settings.update_one(
            {"key": k},
            {"$set": {"value": str(v)}},
            upsert=True
        )
    return {"success": True, "message": "Settings updated"}

# ─── Auth ─────────────────────────────────────────────────────────────────────

@app.post("/api/auth/register")
def register(payload: RegisterRequest):
    if payload.password != payload.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")

    db = get_db()
    phone = payload.phone if payload.phone.startswith("+250") else f"+250{payload.phone.lstrip('0')}"

    if db.users.find_one({"phone": phone}):
        raise HTTPException(status_code=400, detail="Phone number is already registered")

    settings = get_settings_dict(db)
    welcome_bonus = float(settings.get("welcomeBonus", "500"))

    user_id = _new_id("usr")
    ref_code = "AFW" + uuid.uuid4().hex[:5].upper()
    now = _now()

    new_user = {
        "id": user_id,
        "full_name": payload.full_name.strip() or "Apex Investor",
        "phone": phone,
        "password_hash": hash_password(payload.password),
        "referral_code": ref_code,
        "referred_by": payload.referral_code or None,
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
        "created_at": now,
    }
    db.users.insert_one(new_user)

    if welcome_bonus > 0:
        db.transactions.insert_one({
            "id": _new_id("tx"),
            "user_id": user_id,
            "date": now[:16].replace("T", " "),
            "type": "Welcome Bonus",
            "category": "bonus",
            "amount": welcome_bonus,
            "fee": 0.0,
            "direction": "credit",
            "status": "Completed",
            "description": "Account registration welcome gift"
        })

    user_doc = db.users.find_one({"id": user_id})
    user_doc.pop("_id", None)
    user_doc.pop("password_hash", None)

    return {"success": True, "message": "Account created successfully", "user": user_doc}


@app.post("/api/auth/login")
def login(payload: LoginRequest):
    db = get_db()
    phone = payload.phone if payload.phone.startswith("+250") else f"+250{payload.phone.lstrip('0')}"

    user = db.users.find_one({"phone": phone})
    if not user or not verify_password(payload.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid phone number or password")

    if user.get("status") == "suspended":
        raise HTTPException(status_code=403, detail="Account suspended. Contact support.")

    user_doc = dict(user)
    user_doc.pop("_id", None)
    user_doc.pop("password_hash", None)

    return {"success": True, "message": "Login successful", "user": user_doc}

# ─── Deposits ─────────────────────────────────────────────────────────────────

@app.post("/api/deposits")
def submit_deposit(payload: DepositRequest):
    if len(payload.payment_message.strip()) < 15:
        raise HTTPException(status_code=400, detail="Full MoMo SMS confirmation is required for audit")

    db = get_db()
    user = db.users.find_one({"id": payload.user_id})
    vip = db.vip_packages.find_one({"id": payload.vip_id})

    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if not vip:
        raise HTTPException(status_code=404, detail="VIP package not found")

    dep_id = _new_id("dep")
    deposit = {
        "id": dep_id,
        "user_id": payload.user_id,
        "user_phone": user["phone"],
        "user_name": user["full_name"],
        "vip_id": vip["id"],
        "vip_level": vip["level"],
        "amount": vip["investment"],
        "payment_message": payload.payment_message.strip(),
        "screenshot_url": payload.screenshot_url,
        "status": "PENDING",
        "rejection_reason": None,
        "submitted_at": _now(),
        "reviewed_at": None,
        "reviewed_by": None,
    }
    db.deposits.insert_one(deposit)

    return {
        "success": True,
        "message": "Deposit submitted. VIP earnings begin strictly after Admin approval.",
        "deposit_id": dep_id
    }


@app.get("/api/deposits")
def list_deposits(user_id: Optional[str] = Query(default=None)):
    db = get_db()
    query = {"user_id": user_id} if user_id else {}
    docs = list(db.deposits.find(query).sort("submitted_at", -1))
    return {"success": True, "deposits": _strip_ids(docs)}


@app.post("/api/deposits/{deposit_id}/approve")
def approve_deposit(deposit_id: str, payload: AdminActionRequest = AdminActionRequest()):
    db = get_db()
    dep = db.deposits.find_one({"id": deposit_id})
    if not dep:
        raise HTTPException(status_code=404, detail="Deposit not found")

    vip = db.vip_packages.find_one({"id": dep["vip_id"]})
    now = _now()

    db.deposits.update_one(
        {"id": deposit_id},
        {"$set": {"status": "APPROVED", "reviewed_at": now, "reviewed_by": payload.admin_id}}
    )
    db.users.update_one(
        {"id": dep["user_id"]},
        {"$set": {
            "active_vip_id": vip["id"],
            "active_vip_level": vip["level"],
            "vip_activated_at": now,
        }}
    )
    db.transactions.insert_one({
        "id": _new_id("tx"),
        "user_id": dep["user_id"],
        "date": now[:16].replace("T", " "),
        "type": "VIP Activation",
        "category": "deposit",
        "amount": -dep["amount"],
        "fee": 0.0,
        "direction": "debit",
        "status": "Completed",
        "description": f"{vip['name']} activated"
    })

    # Referral reward: credit the referrer
    user = db.users.find_one({"id": dep["user_id"]})
    if user and user.get("referred_by"):
        referrer = db.users.find_one({"referral_code": user["referred_by"]})
        if referrer:
            bonus = vip.get("referral_bonus", 0)
            db.users.update_one(
                {"id": referrer["id"]},
                {"$inc": {"wallet_balance": bonus, "total_earned": bonus}}
            )
            db.transactions.insert_one({
                "id": _new_id("tx"),
                "user_id": referrer["id"],
                "date": now[:16].replace("T", " "),
                "type": "Referral Bonus",
                "category": "referral",
                "amount": bonus,
                "fee": 0.0,
                "direction": "credit",
                "status": "Completed",
                "description": f"Referral reward for {user['full_name']}'s VIP {vip['level']} activation"
            })

    _log_audit(db, payload.admin_id, "APPROVE_DEPOSIT", "deposit", deposit_id)
    return {"success": True, "message": f"Deposit approved. VIP {vip['level']} is now active!"}


@app.post("/api/deposits/{deposit_id}/reject")
def reject_deposit(deposit_id: str, payload: AdminActionRequest):
    db = get_db()
    dep = db.deposits.find_one({"id": deposit_id})
    if not dep:
        raise HTTPException(status_code=404, detail="Deposit not found")

    db.deposits.update_one(
        {"id": deposit_id},
        {"$set": {
            "status": "REJECTED",
            "rejection_reason": payload.reason,
            "reviewed_at": _now(),
            "reviewed_by": payload.admin_id
        }}
    )
    _log_audit(db, payload.admin_id, "REJECT_DEPOSIT", "deposit", deposit_id)
    return {"success": True, "message": "Deposit rejected"}

# ─── Withdrawals ──────────────────────────────────────────────────────────────

@app.post("/api/withdrawals")
def submit_withdrawal(payload: WithdrawalRequest):
    db = get_db()
    settings = get_settings_dict(db)
    min_wth = float(settings.get("minimumWithdrawal", "2000"))

    if payload.amount < min_wth:
        raise HTTPException(status_code=400, detail=f"Minimum withdrawal is {min_wth:,.0f} RWF")

    user = db.users.find_one({"id": payload.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.get("wallet_balance", 0) < payload.amount:
        raise HTTPException(status_code=400, detail="Insufficient wallet balance")

    fee = round(payload.amount * 0.20)
    net_payout = payload.amount - fee
    wth_id = _new_id("wth")
    now = _now()

    db.users.update_one(
        {"id": payload.user_id},
        {"$inc": {"wallet_balance": -payload.amount, "total_withdrawn": payload.amount}}
    )
    db.withdrawals.insert_one({
        "id": wth_id,
        "user_id": payload.user_id,
        "user_phone": user["phone"],
        "user_name": user["full_name"],
        "amount": payload.amount,
        "fee": fee,
        "net_payout": net_payout,
        "payout_phone": payload.payout_phone,
        "status": "PENDING",
        "rejection_reason": None,
        "requested_at": now,
        "processed_at": None,
    })
    db.transactions.insert_one({
        "id": _new_id("tx"),
        "user_id": payload.user_id,
        "date": now[:16].replace("T", " "),
        "type": "Withdrawal",
        "category": "withdrawal",
        "amount": -payload.amount,
        "fee": fee,
        "direction": "debit",
        "status": "Pending",
        "description": f"Payout to {payload.payout_phone} (Net: {net_payout:,.0f} RWF)"
    })

    return {
        "success": True,
        "message": f"Withdrawal of {payload.amount:,.0f} RWF submitted (Net payout: {net_payout:,.0f} RWF after 20% fee)",
        "withdrawal_id": wth_id
    }


@app.get("/api/withdrawals")
def list_withdrawals(user_id: Optional[str] = Query(default=None)):
    db = get_db()
    query = {"user_id": user_id} if user_id else {}
    docs = list(db.withdrawals.find(query).sort("requested_at", -1))
    return {"success": True, "withdrawals": _strip_ids(docs)}


@app.post("/api/withdrawals/{wth_id}/approve")
def approve_withdrawal(wth_id: str, payload: AdminActionRequest = AdminActionRequest()):
    db = get_db()
    wth = db.withdrawals.find_one({"id": wth_id})
    if not wth:
        raise HTTPException(status_code=404, detail="Withdrawal not found")

    db.withdrawals.update_one(
        {"id": wth_id},
        {"$set": {"status": "COMPLETED", "processed_at": _now()}}
    )
    db.transactions.update_one(
        {"user_id": wth["user_id"], "type": "Withdrawal"},
        {"$set": {"status": "Completed"}}
    )
    _log_audit(db, payload.admin_id, "APPROVE_WITHDRAWAL", "withdrawal", wth_id)
    return {"success": True, "message": "Withdrawal approved and processed"}


@app.post("/api/withdrawals/{wth_id}/reject")
def reject_withdrawal(wth_id: str, payload: AdminActionRequest):
    db = get_db()
    wth = db.withdrawals.find_one({"id": wth_id})
    if not wth:
        raise HTTPException(status_code=404, detail="Withdrawal not found")

    # Refund
    db.users.update_one(
        {"id": wth["user_id"]},
        {"$inc": {"wallet_balance": wth["amount"], "total_withdrawn": -wth["amount"]}}
    )
    db.withdrawals.update_one(
        {"id": wth_id},
        {"$set": {"status": "REJECTED", "rejection_reason": payload.reason, "processed_at": _now()}}
    )
    _log_audit(db, payload.admin_id, "REJECT_WITHDRAWAL", "withdrawal", wth_id)
    return {"success": True, "message": "Withdrawal rejected and balance refunded"}

# ─── Transactions ─────────────────────────────────────────────────────────────

@app.get("/api/transactions")
def list_transactions(user_id: Optional[str] = Query(default=None)):
    db = get_db()
    query = {"user_id": user_id} if user_id else {}
    docs = list(db.transactions.find(query).sort("date", -1).limit(200))
    return {"success": True, "transactions": _strip_ids(docs)}

# ─── Daily Check-in ───────────────────────────────────────────────────────────

@app.post("/api/rewards/checkin")
def daily_checkin(payload: CheckInRequest):
    db = get_db()
    user = db.users.find_one({"id": payload.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    today = datetime.utcnow().strftime("%Y-%m-%d")
    if user.get("last_check_in_date") == today:
        raise HTTPException(status_code=400, detail="Already checked in today. Come back tomorrow!")

    settings = get_settings_dict(db)
    bonus = float(settings.get("dailyCheckInBonus", "100"))
    new_streak = (user.get("check_in_streak") or 0) + 1

    db.users.update_one(
        {"id": payload.user_id},
        {"$inc": {"wallet_balance": bonus, "total_earned": bonus},
         "$set": {"last_check_in_date": today, "check_in_streak": new_streak}}
    )
    now = _now()
    db.transactions.insert_one({
        "id": _new_id("tx"),
        "user_id": payload.user_id,
        "date": now[:16].replace("T", " "),
        "type": "Daily Check-In",
        "category": "bonus",
        "amount": bonus,
        "fee": 0.0,
        "direction": "credit",
        "status": "Completed",
        "description": f"Day {new_streak} check-in streak reward"
    })
    return {
        "success": True,
        "message": f"+{bonus:,.0f} RWF check-in bonus credited! 🔥 Day {new_streak} streak",
        "bonus": bonus,
        "streak": new_streak
    }

# ─── Referrals ────────────────────────────────────────────────────────────────

@app.get("/api/referrals")
def get_referrals(user_id: str = Query(...)):
    db = get_db()
    user = db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    referred_users = list(db.users.find({"referred_by": user.get("referral_code")}))
    referral_txs = list(db.transactions.find({"user_id": user_id, "type": "Referral Bonus"}))

    total_earned = sum(tx.get("amount", 0) for tx in referral_txs)
    result = []
    for ru in referred_users:
        result.append({
            "id": ru["id"],
            "name": ru["full_name"],
            "phone": ru["phone"][:7] + "****",
            "joined": ru.get("created_at", "")[:10],
            "vip_level": ru.get("active_vip_level"),
            "status": "active" if ru.get("active_vip_level") else "pending"
        })

    return {
        "success": True,
        "referral_code": user.get("referral_code"),
        "total_referrals": len(result),
        "total_earned_rwf": total_earned,
        "referrals": result
    }

# ─── Admin Endpoints ──────────────────────────────────────────────────────────

@app.get("/api/users/{user_id}")
def get_user(user_id: str):
    db = get_db()
    user = db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.pop("_id", None)
    user.pop("password_hash", None)
    return {"success": True, "user": user}


@app.get("/api/admin/stats")
def admin_stats():
    db = get_db()
    total_users = db.users.count_documents({"role": "user"})
    active_vips = db.users.count_documents({"role": "user", "active_vip_level": {"$ne": None}})
    pending_deposits = db.deposits.count_documents({"status": "PENDING"})
    pending_withdrawals = db.withdrawals.count_documents({"status": "PENDING"})

    dep_pipeline = [{"$match": {"status": "APPROVED"}}, {"$group": {"_id": None, "total": {"$sum": "$amount"}}}]
    dep_result = list(db.deposits.aggregate(dep_pipeline))
    total_investments = dep_result[0]["total"] if dep_result else 0.0

    wth_pipeline = [{"$match": {"status": "COMPLETED"}}, {"$group": {"_id": None, "total": {"$sum": "$amount"}, "fees": {"$sum": "$fee"}}}]
    wth_result = list(db.withdrawals.aggregate(wth_pipeline))
    total_withdrawals = wth_result[0]["total"] if wth_result else 0.0
    total_fees = wth_result[0]["fees"] if wth_result else 0.0

    return {
        "success": True,
        "stats": {
            "totalUsers": total_users,
            "activeVips": active_vips,
            "pendingDeposits": pending_deposits,
            "pendingWithdrawals": pending_withdrawals,
            "totalInvestments": total_investments,
            "totalWithdrawals": total_withdrawals,
            "withdrawalFees": total_fees,
            "platformNetRevenue": total_fees,
        }
    }


@app.get("/api/admin/users")
def admin_list_users():
    db = get_db()
    users = list(db.users.find({}).sort("created_at", -1))
    cleaned = []
    for u in users:
        u.pop("_id", None)
        u.pop("password_hash", None)
        cleaned.append(u)
    return {"success": True, "users": cleaned}


@app.post("/api/admin/users/adjust-balance")
def admin_adjust_balance(payload: AdjustBalanceRequest):
    db = get_db()
    user = db.users.find_one({"id": payload.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    db.users.update_one(
        {"id": payload.user_id},
        {"$inc": {"wallet_balance": payload.amount, "total_earned": max(0, payload.amount)}}
    )
    now = _now()
    db.transactions.insert_one({
        "id": _new_id("tx"),
        "user_id": payload.user_id,
        "date": now[:16].replace("T", " "),
        "type": "Admin Adjustment",
        "category": "adjustment",
        "amount": payload.amount,
        "fee": 0.0,
        "direction": "credit" if payload.amount > 0 else "debit",
        "status": "Completed",
        "description": payload.reason
    })
    _log_audit(db, payload.admin_id, "ADJUST_BALANCE", "user", payload.user_id, str(payload.amount))
    return {"success": True, "message": f"Balance adjusted by {payload.amount:,.0f} RWF"}


@app.get("/api/admin/audit-logs")
def get_audit_logs():
    db = get_db()
    logs = list(db.admin_audit_logs.find({}).sort("timestamp", -1).limit(100))
    return {"success": True, "logs": _strip_ids(logs)}


# ─── Internal Helpers ─────────────────────────────────────────────────────────

def _log_audit(db, admin_id: str, action: str, entity_type: str, entity_id: str, detail: str = ""):
    db.admin_audit_logs.insert_one({
        "id": _new_id("log"),
        "admin_id": admin_id,
        "action": action,
        "entity_type": entity_type,
        "entity_id": entity_id,
        "detail": detail,
        "timestamp": _now()
    })
