"""
Apex Financial Wealth — MongoDB Atlas Database Layer
Replaces SQLite with cloud MongoDB Atlas.
Connection URI: mongodb+srv://mugishaleobeni0_db_user:***@apex.8nlszhi.mongodb.net
"""

import os
import hashlib
import uuid
from datetime import datetime
from pymongo import MongoClient, ASCENDING
from pymongo.errors import DuplicateKeyError, ConnectionFailure
import certifi
from dotenv import load_dotenv

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb+srv://mugishaleobeni0_db_user:SmsVtMglh7F7Evr6@apex.8nlszhi.mongodb.net")
MONGODB_DB_NAME = os.getenv("MONGODB_DB_NAME", "apex_wealth")

_client: MongoClient = None

def get_client() -> MongoClient:
    global _client
    if _client is None:
        _client = MongoClient(
            MONGODB_URI,
            serverSelectionTimeoutMS=10000,
            connectTimeoutMS=10000,
            retryWrites=True,
            w="majority",
            tlsCAFile=certifi.where()
        )
    return _client

def get_db():
    """Return the MongoDB database object."""
    client = get_client()
    return client[MONGODB_DB_NAME]

def hash_password(password: str) -> str:
    salt = "apex_rwanda_salt_2026"
    return hashlib.sha256((password + salt).encode("utf-8")).hexdigest()

def verify_password(password: str, hashed: str) -> bool:
    return hash_password(password) == hashed

def init_db():
    """
    Create indexes and seed VIP packages, settings, and admin user if they don't exist.
    Called once at application startup.
    """
    try:
        db = get_db()

        # === Indexes ===
        db.users.create_index([("phone", ASCENDING)], unique=True)
        db.users.create_index([("referral_code", ASCENDING)], unique=True)

        db.deposits.create_index([("user_id", ASCENDING)])
        db.deposits.create_index([("status", ASCENDING)])
        db.deposits.create_index([("submitted_at", ASCENDING)])

        db.withdrawals.create_index([("user_id", ASCENDING)])
        db.withdrawals.create_index([("status", ASCENDING)])

        db.transactions.create_index([("user_id", ASCENDING)])
        db.transactions.create_index([("date", ASCENDING)])

        db.vip_packages.create_index([("level", ASCENDING)], unique=True)
        db.system_settings.create_index([("key", ASCENDING)], unique=True)
        db.vehicles.create_index([("id", ASCENDING)], unique=True)
        db.notifications.create_index([("created_at", ASCENDING)])
        db.daily_earnings_log.create_index([("user_id", ASCENDING), ("date", ASCENDING)], unique=True)
        db.admin_audit_logs.create_index([("timestamp", ASCENDING)])
        db.referrals.create_index([("referrer_user_id", ASCENDING)])
        db.referrals.create_index([("referred_user_id", ASCENDING)], unique=True)
        db.referrals.create_index([("referral_code", ASCENDING)])
        db.referrals.create_index([("status", ASCENDING)])

        # === Seed Data ===
        if db.vip_packages.count_documents({}) == 0:
            _seed_vip_packages(db)

        if db.vehicles.count_documents({}) == 0:
            _seed_vehicles(db)

        if db.system_settings.count_documents({}) == 0:
            _seed_settings(db)

        _seed_admin_user(db)

        print(f"[Apex DB] Connected to MongoDB Atlas — database: '{MONGODB_DB_NAME}'")
    except Exception as e:
        print(f"[Apex DB Warning] Initial DB seed/index deferral: {e}")


def _seed_vip_packages(db):
    packages = [
        {
            "id": "vip-1", "level": 1, "name": "VIP 1 — Starter Pool",
            "tier": "Starter", "purpose": "Entry-level participation",
            "investment": 6000, "daily_earning": 1200, "daily_fee": 240, "net_daily_income": 960,
            "referral_bonus": 2500, "duration_days": 365, "total_return": 438000,
            "badge": "STARTER", "badge_type": "badge-primary",
            "image": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80",
            "vehicle_name": "Toyota Yaris Urban Pool", "vehicle_category": "Urban Compact Fleet",
            "active_count": 312, "is_active": True
        },
        {
            "id": "vip-2", "level": 2, "name": "VIP 2 — Basic Pool",
            "tier": "Basic", "purpose": "Small asset pool",
            "investment": 12000, "daily_earning": 3000, "daily_fee": 600, "net_daily_income": 2400,
            "referral_bonus": 3000, "duration_days": 365, "total_return": 1095000,
            "badge": "BASIC", "badge_type": "badge-primary",
            "image": "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80",
            "vehicle_name": "Toyota RAV4 Compact", "vehicle_category": "City Crossover Pool",
            "active_count": 248, "is_active": True
        },
        {
            "id": "vip-3", "level": 3, "name": "VIP 3 — Vehicle Pool",
            "tier": "Vehicle Pool", "purpose": "Vehicle participation",
            "investment": 25000, "daily_earning": 5500, "daily_fee": 1100, "net_daily_income": 4400,
            "referral_bonus": 5000, "duration_days": 365, "total_return": 2007500,
            "badge": "POPULAR", "badge_type": "badge-popular",
            "image": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
            "vehicle_name": "Toyota Vanguard AWD", "vehicle_category": "Midsize Transport Pool",
            "active_count": 189, "is_active": True
        },
        {
            "id": "vip-4", "level": 4, "name": "VIP 4 — Vehicle Pool",
            "tier": "Vehicle Pool", "purpose": "Vehicle participation",
            "investment": 50000, "daily_earning": 11500, "daily_fee": 2300, "net_daily_income": 9200,
            "referral_bonus": 7500, "duration_days": 365, "total_return": 4197500,
            "badge": "TRENDING", "badge_type": "badge-popular",
            "image": "https://images.unsplash.com/photo-1506015391300-4802dc74de2e?auto=format&fit=crop&w=800&q=80",
            "vehicle_name": "Mitsubishi Pajero 4x4", "vehicle_category": "Regional Transport Pool",
            "active_count": 154, "is_active": True
        },
        {
            "id": "vip-5", "level": 5, "name": "VIP 5 — Premium Vehicle Pool",
            "tier": "Premium Vehicle Pool", "purpose": "Larger allocation",
            "investment": 100000, "daily_earning": 25000, "daily_fee": 5000, "net_daily_income": 20000,
            "referral_bonus": 10000, "duration_days": 365, "total_return": 9125000,
            "badge": "HOT", "badge_type": "badge-hot",
            "image": "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=800&q=80",
            "vehicle_name": "Toyota Prado TX Premium", "vehicle_category": "Corporate Rental Pool",
            "active_count": 112, "is_active": True
        },
        {
            "id": "vip-6", "level": 6, "name": "VIP 6 — Premium Vehicle Pool",
            "tier": "Premium Vehicle Pool", "purpose": "Larger allocation",
            "investment": 150000, "daily_earning": 37500, "daily_fee": 7500, "net_daily_income": 30000,
            "referral_bonus": 15000, "duration_days": 365, "total_return": 13687500,
            "badge": "PREMIUM", "badge_type": "badge-hot",
            "image": "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80",
            "vehicle_name": "Land Cruiser V8 Executive", "vehicle_category": "Executive Fleet Pool",
            "active_count": 86, "is_active": True
        },
        {
            "id": "vip-7", "level": 7, "name": "VIP 7 — Executive Fleet",
            "tier": "Executive Fleet", "purpose": "Higher asset allocation",
            "investment": 250000, "daily_earning": 62500, "daily_fee": 12500, "net_daily_income": 50000,
            "referral_bonus": 25000, "duration_days": 365, "total_return": 22812500,
            "badge": "EXECUTIVE", "badge_type": "badge-elite",
            "image": "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80",
            "vehicle_name": "Mercedes-Benz E-Class Fleet", "vehicle_category": "VIP Hospitality Transport",
            "active_count": 42, "is_active": True
        },
        {
            "id": "vip-8", "level": 8, "name": "VIP 8 — Business Fleet",
            "tier": "Business Fleet", "purpose": "Fleet participation",
            "investment": 500000, "daily_earning": 125000, "daily_fee": 25000, "net_daily_income": 100000,
            "referral_bonus": 50000, "duration_days": 365, "total_return": 45625000,
            "badge": "BUSINESS", "badge_type": "badge-elite",
            "image": "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=800&q=80",
            "vehicle_name": "Toyota Coaster Passenger Fleet", "vehicle_category": "Commercial Intercity Fleet",
            "active_count": 29, "is_active": True
        },
        {
            "id": "vip-9", "level": 9, "name": "VIP 9 — Elite Fleet",
            "tier": "Elite Fleet", "purpose": "Large asset allocation",
            "investment": 750000, "daily_earning": 187500, "daily_fee": 37500, "net_daily_income": 150000,
            "referral_bonus": 75000, "duration_days": 365, "total_return": 68437500,
            "badge": "ELITE", "badge_type": "badge-elite",
            "image": "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80",
            "vehicle_name": "Porsche Cayenne Turbo Fleet", "vehicle_category": "Luxury Diplomatic Fleet",
            "active_count": 18, "is_active": True
        },
        {
            "id": "vip-10", "level": 10, "name": "VIP 10 — Apex Fleet",
            "tier": "Apex Fleet", "purpose": "Highest investment tier",
            "investment": 1000000, "daily_earning": 250000, "daily_fee": 50000, "net_daily_income": 200000,
            "referral_bonus": 100000, "duration_days": 365, "total_return": 91250000,
            "badge": "APEX FLAGSHIP", "badge_type": "badge-hot",
            "image": "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=800&q=80",
            "vehicle_name": "Range Rover Autobiography Flagship", "vehicle_category": "Apex Premier Fleet",
            "active_count": 14, "is_active": True
        }
    ]
    db.vip_packages.insert_many(packages)
    print("[Apex DB] VIP packages seeded.")


def _seed_vehicles(db):
    vehicles = [
        {
            "id": "veh_yaris_01",
            "name": "Toyota Yaris Urban Pool",
            "category": "Urban Compact Fleet",
            "image": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80",
            "description": "Fuel-efficient city transport fleet operating across Kigali commercial corridors.",
            "units": 312,
            "status": "Active",
            "created_at": datetime.utcnow().isoformat()
        },
        {
            "id": "veh_rav4_02",
            "name": "Toyota RAV4 Compact",
            "category": "City Crossover Pool",
            "image": "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80",
            "description": "Popular crossover fleet for airport and business corridor transportation.",
            "units": 248,
            "status": "Active",
            "created_at": datetime.utcnow().isoformat()
        },
        {
            "id": "veh_vanguard_03",
            "name": "Toyota Vanguard AWD",
            "category": "Midsize Transport Pool",
            "image": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
            "description": "Mid-sized reliable transport operating on regional and suburban routes.",
            "units": 189,
            "status": "Active",
            "created_at": datetime.utcnow().isoformat()
        },
        {
            "id": "veh_pajero_04",
            "name": "Mitsubishi Pajero 4x4",
            "category": "Regional Transport Pool",
            "image": "https://images.unsplash.com/photo-1506015391300-4802dc74de2e?auto=format&fit=crop&w=800&q=80",
            "description": "Heavy-duty 4x4 transport servicing provincial logistics and tours.",
            "units": 154,
            "status": "Active",
            "created_at": datetime.utcnow().isoformat()
        },
        {
            "id": "veh_prado_05",
            "name": "Toyota Prado TX Premium",
            "category": "Corporate Rental Pool",
            "image": "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=800&q=80",
            "description": "High-demand corporate and NGO fleet pool deployed across Rwanda.",
            "units": 112,
            "status": "Active",
            "created_at": datetime.utcnow().isoformat()
        },
        {
            "id": "veh_landcruiser_06",
            "name": "Land Cruiser V8 Executive",
            "category": "Executive Fleet Pool",
            "image": "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80",
            "description": "Executive transportation pool for diplomatic and luxury hospitality.",
            "units": 86,
            "status": "Active",
            "created_at": datetime.utcnow().isoformat()
        },
        {
            "id": "veh_mercedes_07",
            "name": "Mercedes-Benz E-Class Fleet",
            "category": "VIP Hospitality Transport",
            "image": "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80",
            "description": "Luxury sedan fleet serving 5-star hotels and international summits.",
            "units": 42,
            "status": "Active",
            "created_at": datetime.utcnow().isoformat()
        },
        {
            "id": "veh_coaster_08",
            "name": "Toyota Coaster Passenger Fleet",
            "category": "Commercial Intercity Fleet",
            "image": "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=800&q=80",
            "description": "High-occupancy mass transport fleet operating on major Rwandan highways.",
            "units": 29,
            "status": "Active",
            "created_at": datetime.utcnow().isoformat()
        },
        {
            "id": "veh_cayenne_09",
            "name": "Porsche Cayenne Turbo Fleet",
            "category": "Luxury Diplomatic Fleet",
            "image": "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80",
            "description": "Elite luxury asset allocation for premier event and dignitary mobility.",
            "units": 18,
            "status": "Active",
            "created_at": datetime.utcnow().isoformat()
        },
        {
            "id": "veh_rangerover_10",
            "name": "Range Rover Autobiography Flagship",
            "category": "Apex Premier Fleet",
            "image": "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=800&q=80",
            "description": "Apex flagship fleet representing peak institutional asset yield.",
            "units": 14,
            "status": "Active",
            "created_at": datetime.utcnow().isoformat()
        }
    ]
    db.vehicles.insert_many(vehicles)
    print("[Apex DB] Vehicles seeded.")


def _seed_settings(db):
    settings = [
        {"key": "platformName",         "value": "Apex Financial Wealth"},
        {"key": "minimumWithdrawal",    "value": "2000"},
        {"key": "withdrawalFeePercent", "value": "20"},
        {"key": "welcomeBonus",         "value": "500"},
        {"key": "dailyCheckInBonus",    "value": "100"},
        {"key": "currency",             "value": "RWF"},
        {"key": "timezone",             "value": "Africa/Kigali"},
        {"key": "paymentNumber",        "value": "0792946680"},
        {"key": "paymentAccountName",   "value": "APEX WEALTH ASSETS LTD"},
        {"key": "paymentProvider",      "value": "MTN Mobile Money / Airtel Money"},
        {"key": "paymentInstructions",  "value": "Send {amount} RWF to MTN MoMo 0792946680 (Name: APEX WEALTH ASSETS LTD). After payment, copy the ENTIRE SMS confirmation and paste below."},
        {"key": "referralRewardEnabled","value": "true"},
    ]
    db.system_settings.insert_many(settings)
    print("[Apex DB] System settings seeded.")


def _seed_admin_user(db):
    now = datetime.utcnow().isoformat()
    # 1. Requested Super Admin 0792946680
    db.users.update_one(
        {"phone": "+250792946680"},
        {"$set": {
            "id": "adm_super_0792946680",
            "full_name": "Apex Super Admin",
            "phone": "+250792946680",
            "password_hash": hash_password("admin123"),
            "referral_code": "APEXSUPER",
            "referred_by": None,
            "role": "super_admin",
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
        }},
        upsert=True
    )

    # 2. Secondary System Admin +250788459900
    db.users.update_one(
        {"phone": "+250788459900"},
        {"$setOnInsert": {
            "id": "adm_kigali_01",
            "full_name": "System Administrator",
            "phone": "+250788459900",
            "password_hash": hash_password("admin123"),
            "referral_code": "AFWADMIN",
            "referred_by": None,
            "role": "admin",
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
        }},
        upsert=True
    )
    print("[Apex DB] Admin accounts verified: +250792946680 (Super Admin) & +250788459900 / admin123")


def get_settings_dict(db) -> dict:
    """Fetch all settings as a key→value dict."""
    docs = db.system_settings.find({})
    return {doc["key"]: doc["value"] for doc in docs}
