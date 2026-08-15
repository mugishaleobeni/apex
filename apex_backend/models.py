from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(String(50), primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    phone = Column(String(20), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    referral_code = Column(String(20), unique=True, index=True, nullable=False)
    referred_by = Column(String(20), nullable=True)
    role = Column(String(20), default="user") # user, admin
    wallet_balance = Column(Float, default=500.0) # RWF (includes welcome gift)
    total_earned = Column(Float, default=500.0)
    total_withdrawn = Column(Float, default=0.0)
    active_vip_id = Column(String(50), nullable=True)
    active_vip_level = Column(Integer, nullable=True)
    vip_activated_at = Column(DateTime, nullable=True)
    check_in_streak = Column(Integer, default=0)
    last_check_in_date = Column(String(20), nullable=True)
    status = Column(String(20), default="active") # active, suspended
    created_at = Column(DateTime, default=datetime.utcnow)

class VipPackage(Base):
    __tablename__ = "vip_packages"

    id = Column(String(50), primary_key=True, index=True)
    level = Column(Integer, unique=True, nullable=False)
    name = Column(String(100), nullable=False)
    tier = Column(String(100), nullable=False)
    purpose = Column(String(255), nullable=False)
    investment = Column(Float, nullable=False)
    daily_earning = Column(Float, nullable=False)
    daily_fee = Column(Float, nullable=False) # 20%
    net_daily_income = Column(Float, nullable=False)
    referral_bonus = Column(Float, nullable=False)
    duration_days = Column(Integer, default=365)
    vehicle_name = Column(String(150), nullable=False)
    image = Column(String(500), nullable=False)
    is_active = Column(Boolean, default=True)

class Deposit(Base):
    __tablename__ = "deposits"

    id = Column(String(50), primary_key=True, index=True)
    user_id = Column(String(50), ForeignKey("users.id"), nullable=False)
    vip_id = Column(String(50), ForeignKey("vip_packages.id"), nullable=False)
    vip_level = Column(Integer, nullable=False)
    amount = Column(Float, nullable=False)
    payment_message = Column(Text, nullable=False)
    screenshot_url = Column(String(500), nullable=True)
    status = Column(String(20), default="PENDING") # PENDING, APPROVED, REJECTED
    rejection_reason = Column(String(255), nullable=True)
    submitted_at = Column(DateTime, default=datetime.utcnow)
    reviewed_at = Column(DateTime, nullable=True)
    reviewed_by = Column(String(50), nullable=True)

class Withdrawal(Base):
    __tablename__ = "withdrawals"

    id = Column(String(50), primary_key=True, index=True)
    user_id = Column(String(50), ForeignKey("users.id"), nullable=False)
    amount = Column(Float, nullable=False)
    fee = Column(Float, nullable=False) # 20%
    net_payout = Column(Float, nullable=False)
    payout_phone = Column(String(20), nullable=False)
    status = Column(String(20), default="PENDING") # PENDING, COMPLETED, REJECTED
    rejection_reason = Column(String(255), nullable=True)
    requested_at = Column(DateTime, default=datetime.utcnow)
    processed_at = Column(DateTime, nullable=True)

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(String(50), primary_key=True, index=True)
    user_id = Column(String(50), ForeignKey("users.id"), nullable=False)
    type = Column(String(50), nullable=False) # Daily Earning, Withdrawal, Referral Bonus, VIP Activation, Welcome Bonus
    category = Column(String(50), nullable=False) # earning, withdrawal, referral, deposit, bonus
    amount = Column(Float, nullable=False)
    fee = Column(Float, default=0.0)
    direction = Column(String(10), nullable=False) # credit, debit
    status = Column(String(20), default="Completed") # Completed, Pending, Rejected
    description = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class AdminAuditLog(Base):
    __tablename__ = "admin_audit_logs"

    id = Column(String(50), primary_key=True, index=True)
    admin_id = Column(String(50), nullable=False)
    action = Column(String(100), nullable=False)
    entity_type = Column(String(50), nullable=False)
    entity_id = Column(String(50), nullable=False)
    old_value = Column(Text, nullable=True)
    new_value = Column(Text, nullable=True)
    ip_address = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Setting(Base):
    __tablename__ = "system_settings"

    key = Column(String(50), primary_key=True)
    value = Column(Text, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow)
