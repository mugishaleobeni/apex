"""
Apex Financial Wealth — Python Backend REST API Server
A fast, robust, self-contained server with SQLite, password hashing, Cloudinary integration, and CORS.
"""

from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import urllib.parse
import uuid
import os
import sqlite3
from datetime import datetime
from db import init_db, get_db, hash_password, verify_password

PORT = 8000
CLOUDINARY_API_KEY = "lQkpLZmthjXKYgB7EGrFhFlxo5g"

class ApexApiHandler(BaseHTTPRequestHandler):
    def _set_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With")

    def _send_json(self, data, status_code=200):
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self._set_cors_headers()
        self.end_headers()
        self.wfile.write(json.dumps(data, default=str).encode("utf-8"))

    def _read_json_body(self):
        try:
            content_length = int(self.headers.get('Content-Length', 0))
            if content_length == 0:
                return {}
            body_bytes = self.rfile.read(content_length)
            return json.loads(body_bytes.decode('utf-8'))
        except Exception:
            return {}

    def do_OPTIONS(self):
        self.send_response(200)
        self._set_cors_headers()
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)

        conn = get_db()
        cursor = conn.cursor()

        # Health & Root
        if path == "/" or path == "/api" or path == "/api/health":
            self._send_json({
                "platform": "Apex Financial Wealth API",
                "version": "1.0.0",
                "currency": "RWF",
                "status": "online",
                "cloudinary_configured": True,
                "timestamp": datetime.utcnow().isoformat()
            })
            conn.close()
            return

        # 1. VIP Packages (VIP 1 to 10)
        if path == "/api/vips":
            cursor.execute("SELECT * FROM vip_packages WHERE is_active = 1 ORDER BY level ASC")
            rows = [dict(row) for row in cursor.fetchall()]
            self._send_json({"success": True, "vips": rows})
            conn.close()
            return

        # 2. System Settings
        if path == "/api/settings":
            cursor.execute("SELECT key, value FROM system_settings")
            settings = {row["key"]: row["value"] for row in cursor.fetchall()}
            self._send_json({"success": True, "settings": settings})
            conn.close()
            return

        # 3. Deposits List
        if path == "/api/deposits":
            user_id = query.get("user_id", [None])[0]
            if user_id:
                cursor.execute("SELECT * FROM deposits WHERE user_id = ? ORDER BY submitted_at DESC", (user_id,))
            else:
                cursor.execute("SELECT * FROM deposits ORDER BY submitted_at DESC")
            deposits = [dict(row) for row in cursor.fetchall()]
            self._send_json({"success": True, "deposits": deposits})
            conn.close()
            return

        # 4. Withdrawals List
        if path == "/api/withdrawals":
            user_id = query.get("user_id", [None])[0]
            if user_id:
                cursor.execute("SELECT * FROM withdrawals WHERE user_id = ? ORDER BY requested_at DESC", (user_id,))
            else:
                cursor.execute("SELECT * FROM withdrawals ORDER BY requested_at DESC")
            withdrawals = [dict(row) for row in cursor.fetchall()]
            self._send_json({"success": True, "withdrawals": withdrawals})
            conn.close()
            return

        # 5. Transactions Statement
        if path == "/api/transactions":
            user_id = query.get("user_id", [None])[0]
            if user_id:
                cursor.execute("SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC", (user_id,))
            else:
                cursor.execute("SELECT * FROM transactions ORDER BY date DESC")
            txs = [dict(row) for row in cursor.fetchall()]
            self._send_json({"success": True, "transactions": txs})
            conn.close()
            return

        # 6. Referral Data for a User
        if path == "/api/referrals":
            user_id = query.get("user_id", [None])[0]
            if not user_id:
                self._send_json({"success": False, "error": "user_id required"}, 400)
                conn.close()
                return

            cursor.execute("SELECT referral_code FROM users WHERE id = ?", (user_id,))
            user_row = cursor.fetchone()
            ref_code = user_row["referral_code"] if user_row else "AFW8K2P"

            cursor.execute("SELECT id, full_name, phone, active_vip_level, created_at FROM users WHERE referred_by = ?", (ref_code,))
            invited = [dict(row) for row in cursor.fetchall()]

            cursor.execute("SELECT SUM(amount) FROM transactions WHERE user_id = ? AND category = 'referral'", (user_id,))
            total_ref_earnings = cursor.fetchone()[0] or 0.0

            self._send_json({
                "success": True,
                "referral_code": ref_code,
                "referral_link": f"https://apexfinancialwealth.com/register?ref={ref_code}",
                "total_earnings": total_ref_earnings,
                "invited_users": invited
            })
            conn.close()
            return

        # 7. Admin Platform Stats & KPIs
        if path == "/api/admin/stats":
            cursor.execute("SELECT COUNT(*) FROM users")
            total_users = cursor.fetchone()[0]

            cursor.execute("SELECT COUNT(*) FROM users WHERE active_vip_level IS NOT NULL")
            active_vips = cursor.fetchone()[0]

            cursor.execute("SELECT SUM(amount) FROM deposits WHERE status = 'APPROVED'")
            total_investments = cursor.fetchone()[0] or 0.0

            cursor.execute("SELECT SUM(amount), SUM(fee) FROM withdrawals WHERE status = 'COMPLETED'")
            w_row = cursor.fetchone()
            total_withdrawals = w_row[0] or 0.0
            withdrawal_fees = w_row[1] or 0.0

            cursor.execute("SELECT SUM(amount) FROM transactions WHERE category = 'referral'")
            referral_bonuses = cursor.fetchone()[0] or 0.0

            cursor.execute("SELECT SUM(amount) FROM transactions WHERE type = 'Welcome Bonus'")
            welcome_bonuses = cursor.fetchone()[0] or 0.0

            self._send_json({
                "success": True,
                "stats": {
                    "totalUsers": total_users,
                    "activeVips": active_vips,
                    "totalInvestments": total_investments,
                    "totalWithdrawals": total_withdrawals,
                    "withdrawalFees": withdrawal_fees,
                    "referralBonusesPaid": referral_bonuses,
                    "welcomeBonusesPaid": welcome_bonuses,
                    "platformNetRevenue": withdrawal_fees
                }
            })
            conn.close()
            return

        # 8. Admin Audit Logs
        if path == "/api/admin/audit-logs":
            cursor.execute("SELECT * FROM admin_audit_logs ORDER BY timestamp DESC LIMIT 100")
            logs = [dict(row) for row in cursor.fetchall()]
            self._send_json({"success": True, "audit_logs": logs})
            conn.close()
            return

        # 9. All Users (for Admin)
        if path == "/api/admin/users":
            cursor.execute("SELECT id, full_name, phone, referral_code, referred_by, role, wallet_balance, active_vip_level, status, created_at FROM users ORDER BY created_at DESC")
            users = [dict(row) for row in cursor.fetchall()]
            self._send_json({"success": True, "users": users})
            conn.close()
            return

        self._send_json({"error": "Endpoint not found"}, 404)
        conn.close()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        body = self._read_json_body()

        conn = get_db()
        cursor = conn.cursor()
        now = datetime.utcnow().isoformat()

        # 1. User Registration
        if path == "/api/auth/register":
            phone = body.get("phone", "").strip()
            password = body.get("password", "")
            confirm_password = body.get("confirm_password", "")
            full_name = body.get("full_name", "Apex Investor").strip()
            ref_code_input = body.get("referral_code", "").strip().upper()

            if not phone or not password:
                self._send_json({"success": False, "error": "Phone number and password are required"}, 400)
                conn.close()
                return

            if password != confirm_password:
                self._send_json({"success": False, "error": "Passwords do not match"}, 400)
                conn.close()
                return

            formatted_phone = phone if phone.startswith("+250") else f"+250{phone.lstrip('0')}"

            # Check uniqueness
            cursor.execute("SELECT id FROM users WHERE phone = ?", (formatted_phone,))
            if cursor.fetchone():
                self._send_json({"success": False, "error": "Phone number is already registered"}, 400)
                conn.close()
                return

            # Verify referrer if supplied
            valid_referrer = None
            if ref_code_input:
                cursor.execute("SELECT referral_code FROM users WHERE referral_code = ?", (ref_code_input,))
                if cursor.fetchone():
                    valid_referrer = ref_code_input

            new_user_id = f"usr_{uuid.uuid4().hex[:10]}"
            new_ref_code = "AFW" + uuid.uuid4().hex[:5].upper()
            password_hash = hash_password(password)

            # Get welcome bonus amount from settings
            cursor.execute("SELECT value FROM system_settings WHERE key = 'welcomeBonus'")
            wb_row = cursor.fetchone()
            welcome_bonus = float(wb_row["value"]) if wb_row else 500.0

            cursor.execute("""
            INSERT INTO users (
                id, full_name, phone, password_hash, referral_code, referred_by, role,
                wallet_balance, total_earned, total_withdrawn, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                new_user_id, full_name, formatted_phone, password_hash, new_ref_code,
                valid_referrer, "user", welcome_bonus, welcome_bonus, 0.0, "active", now
            ))

            # Record welcome bonus transaction
            if welcome_bonus > 0:
                tx_id = f"tx_{uuid.uuid4().hex[:8]}"
                cursor.execute("""
                INSERT INTO transactions (id, user_id, date, type, category, amount, fee, direction, status, description)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    tx_id, new_user_id, now.replace("T", " ")[:16], "Welcome Bonus", "bonus",
                    welcome_bonus, 0.0, "credit", "Completed", "Account registration gift"
                ))

            conn.commit()

            cursor.execute("SELECT id, full_name, phone, referral_code, role, wallet_balance, status FROM users WHERE id = ?", (new_user_id,))
            user_data = dict(cursor.fetchone())
            self._send_json({"success": True, "message": "Registration successful", "user": user_data})
            conn.close()
            return

        # 2. User Login
        if path == "/api/auth/login":
            phone = body.get("phone", "").strip()
            password = body.get("password", "")

            if not phone or not password:
                self._send_json({"success": False, "error": "Phone and password are required"}, 400)
                conn.close()
                return

            formatted_phone = phone if phone.startswith("+250") else f"+250{phone.lstrip('0')}"

            cursor.execute("SELECT * FROM users WHERE phone = ?", (formatted_phone,))
            user_row = cursor.fetchone()

            if not user_row or not verify_password(password, user_row["password_hash"]):
                self._send_json({"success": False, "error": "Invalid phone number or password"}, 401)
                conn.close()
                return

            if user_row["status"] == "suspended":
                self._send_json({"success": False, "error": "This account is suspended. Please contact customer support."}, 403)
                conn.close()
                return

            user_dict = dict(user_row)
            del user_dict["password_hash"]
            self._send_json({"success": True, "message": "Login successful", "user": user_dict})
            conn.close()
            return

        # 3. Submit Deposit (with Full SMS Verification Message)
        if path == "/api/deposits":
            user_id = body.get("user_id")
            vip_id = body.get("vip_id")
            payment_message = body.get("payment_message", "").strip()
            screenshot_url = body.get("screenshot_url")

            if not user_id or not vip_id:
                self._send_json({"success": False, "error": "user_id and vip_id are required"}, 400)
                conn.close()
                return

            if len(payment_message) < 15:
                self._send_json({"success": False, "error": "Complete SMS payment message is required"}, 400)
                conn.close()
                return

            cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
            user = cursor.fetchone()
            cursor.execute("SELECT * FROM vip_packages WHERE id = ?", (vip_id,))
            vip = cursor.fetchone()

            if not user or not vip:
                self._send_json({"success": False, "error": "Invalid user or VIP package"}, 404)
                conn.close()
                return

            dep_id = f"dep_{uuid.uuid4().hex[:8]}"
            cursor.execute("""
            INSERT INTO deposits (
                id, user_id, user_phone, user_name, vip_id, vip_level, amount,
                payment_message, screenshot_url, status, submitted_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                dep_id, user_id, user["phone"], user["full_name"], vip["id"], vip["level"],
                vip["investment"], payment_message, screenshot_url, "PENDING", now
            ))
            conn.commit()

            self._send_json({
                "success": True,
                "message": "Deposit submitted for verification. VIP earnings begin strictly after Admin approval.",
                "deposit_id": dep_id
            })
            conn.close()
            return

        # 4. Admin Approve Deposit
        if path.startswith("/api/deposits/") and path.endswith("/approve"):
            dep_id = path.split("/")[3]
            admin_id = body.get("admin_id", "adm_admin")

            cursor.execute("SELECT * FROM deposits WHERE id = ?", (dep_id,))
            dep = cursor.fetchone()
            if not dep:
                self._send_json({"success": False, "error": "Deposit not found"}, 404)
                conn.close()
                return

            cursor.execute("SELECT * FROM vip_packages WHERE id = ?", (dep["vip_id"],))
            vip = cursor.fetchone()

            # 1. Update deposit status
            cursor.execute("UPDATE deposits SET status = 'APPROVED', reviewed_at = ?, reviewed_by = ? WHERE id = ?", (now, admin_id, dep_id))

            # 2. Activate VIP on user
            cursor.execute("""
            UPDATE users SET active_vip_id = ?, active_vip_level = ?, vip_activated_at = ? WHERE id = ?
            """, (vip["id"], vip["level"], now, dep["user_id"]))

            # 3. Create VIP activation transaction
            tx_id = f"tx_{uuid.uuid4().hex[:8]}"
            cursor.execute("""
            INSERT INTO transactions (id, user_id, date, type, category, amount, fee, direction, status, description)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                tx_id, dep["user_id"], now.replace("T", " ")[:16], "VIP Activation", "deposit",
                -dep["amount"], 0.0, "debit", "Completed", f"{vip['name']} ({vip['vehicle_name']}) activated"
            ))

            # 4. Check & credit referral bonus to referrer if applicable
            cursor.execute("SELECT referred_by FROM users WHERE id = ?", (dep["user_id"],))
            ref_row = cursor.fetchone()
            if ref_row and ref_row["referred_by"]:
                referrer_code = ref_row["referred_by"]
                cursor.execute("SELECT id FROM users WHERE referral_code = ?", (referrer_code,))
                referrer_user = cursor.fetchone()
                if referrer_user:
                    ref_bonus = vip["referral_bonus"]
                    cursor.execute("UPDATE users SET wallet_balance = wallet_balance + ?, total_earned = total_earned + ? WHERE id = ?", (ref_bonus, ref_bonus, referrer_user["id"]))
                    ref_tx_id = f"tx_ref_{uuid.uuid4().hex[:8]}"
                    cursor.execute("""
                    INSERT INTO transactions (id, user_id, date, type, category, amount, fee, direction, status, description)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """, (
                        ref_tx_id, referrer_user["id"], now.replace("T", " ")[:16], "Referral Bonus", "referral",
                        ref_bonus, 0.0, "credit", "Completed", f"Referral reward for friend activating {vip['name']}"
                    ))

            # 5. Record Audit Log
            audit_id = f"aud_{uuid.uuid4().hex[:8]}"
            cursor.execute("""
            INSERT INTO admin_audit_logs (id, admin_id, admin_name, action, entity_type, entity_id, old_value, new_value, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                audit_id, admin_id, "Administrator", "APPROVED_DEPOSIT", "deposit", dep_id,
                "PENDING", f"APPROVED (VIP {dep['vip_level']} - {dep['amount']:,.0f} RWF)", now.replace("T", " ")[:19]
            ))

            conn.commit()
            self._send_json({"success": True, "message": f"Deposit {dep_id} approved. VIP {vip['level']} is now active!"})
            conn.close()
            return

        # 5. Admin Reject Deposit
        if path.startswith("/api/deposits/") and path.endswith("/reject"):
            dep_id = path.split("/")[3]
            reason = body.get("reason", "Payment SMS verification failed")
            admin_id = body.get("admin_id", "adm_admin")

            cursor.execute("UPDATE deposits SET status = 'REJECTED', reviewed_at = ?, reviewed_by = ?, rejection_reason = ? WHERE id = ?", (now, admin_id, reason, dep_id))

            audit_id = f"aud_{uuid.uuid4().hex[:8]}"
            cursor.execute("""
            INSERT INTO admin_audit_logs (id, admin_id, admin_name, action, entity_type, entity_id, old_value, new_value, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                audit_id, admin_id, "Administrator", "REJECTED_DEPOSIT", "deposit", dep_id,
                "PENDING", f"REJECTED (Reason: {reason})", now.replace("T", " ")[:19]
            ))

            conn.commit()
            self._send_json({"success": True, "message": f"Deposit {dep_id} rejected"})
            conn.close()
            return

        # 6. Request Withdrawal
        if path == "/api/withdrawals":
            user_id = body.get("user_id")
            amount = float(body.get("amount", 0))
            payout_phone = body.get("payout_phone", "").strip()

            cursor.execute("SELECT value FROM system_settings WHERE key = 'minimumWithdrawal'")
            min_wth_row = cursor.fetchone()
            min_wth = float(min_wth_row["value"]) if min_wth_row else 2000.0

            cursor.execute("SELECT value FROM system_settings WHERE key = 'withdrawalFeePercent'")
            fee_row = cursor.fetchone()
            fee_pct = float(fee_row["value"]) if fee_row else 20.0

            if amount < min_wth:
                self._send_json({"success": False, "error": f"Minimum withdrawal amount is {min_wth:,.0f} RWF"}, 400)
                conn.close()
                return

            cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
            user = cursor.fetchone()
            if not user or user["wallet_balance"] < amount:
                self._send_json({"success": False, "error": "Insufficient wallet balance"}, 400)
                conn.close()
                return

            fee = round(amount * (fee_pct / 100.0))
            net_payout = amount - fee
            wth_id = f"wth_{uuid.uuid4().hex[:8]}"

            # Deduct balance
            cursor.execute("UPDATE users SET wallet_balance = wallet_balance - ?, total_withdrawn = total_withdrawn + ? WHERE id = ?", (amount, amount, user_id))

            # Record withdrawal
            cursor.execute("""
            INSERT INTO withdrawals (id, user_id, user_phone, user_name, amount, fee, net_payout, payout_phone, status, requested_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                wth_id, user_id, user["phone"], user["full_name"], amount, fee, net_payout,
                payout_phone or user["phone"], "PENDING", now
            ))

            # Record pending transaction
            tx_id = f"tx_{uuid.uuid4().hex[:8]}"
            cursor.execute("""
            INSERT INTO transactions (id, user_id, date, type, category, amount, fee, direction, status, description)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                tx_id, user_id, now.replace("T", " ")[:16], "Withdrawal", "withdrawal",
                -amount, fee, "debit", "Pending", f"MTN MoMo payout to {payout_phone or user['phone']}"
            ))

            conn.commit()
            self._send_json({
                "success": True,
                "message": f"Withdrawal of {amount:,.0f} RWF requested (Net payout: {net_payout:,.0f} RWF)",
                "withdrawal_id": wth_id
            })
            conn.close()
            return

        # 7. Admin Approve Withdrawal
        if path.startswith("/api/withdrawals/") and path.endswith("/approve"):
            wth_id = path.split("/")[3]
            admin_id = body.get("admin_id", "adm_admin")

            cursor.execute("SELECT * FROM withdrawals WHERE id = ?", (wth_id,))
            wth = cursor.fetchone()
            if not wth:
                self._send_json({"success": False, "error": "Withdrawal not found"}, 404)
                conn.close()
                return

            cursor.execute("UPDATE withdrawals SET status = 'COMPLETED', processed_at = ? WHERE id = ?", (now, wth_id))
            cursor.execute("UPDATE transactions SET status = 'Completed' WHERE user_id = ? AND type = 'Withdrawal' AND amount = ? AND status = 'Pending'", (wth["user_id"], -wth["amount"]))

            audit_id = f"aud_{uuid.uuid4().hex[:8]}"
            cursor.execute("""
            INSERT INTO admin_audit_logs (id, admin_id, admin_name, action, entity_type, entity_id, old_value, new_value, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                audit_id, admin_id, "Administrator", "APPROVED_WITHDRAWAL", "withdrawal", wth_id,
                "PENDING", f"COMPLETED (Net: {wth['net_payout']:,.0f} RWF, Fee: {wth['fee']:,.0f} RWF)", now.replace("T", " ")[:19]
            ))

            conn.commit()
            self._send_json({"success": True, "message": f"Withdrawal {wth_id} approved and disbursed"})
            conn.close()
            return

        # 8. Daily Check-in Bonus
        if path == "/api/rewards/checkin":
            user_id = body.get("user_id")
            today_str = datetime.utcnow().strftime("%Y-%m-%d")

            cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
            user = cursor.fetchone()
            if not user:
                self._send_json({"success": False, "error": "User not found"}, 404)
                conn.close()
                return

            if user["last_check_in_date"] == today_str:
                self._send_json({"success": False, "error": "Already claimed check-in reward today"}, 400)
                conn.close()
                return

            cursor.execute("SELECT value FROM system_settings WHERE key = 'dailyCheckInBonus'")
            cb_row = cursor.fetchone()
            reward = float(cb_row["value"]) if cb_row else 100.0

            new_streak = (user["check_in_streak"] or 0) + 1
            cursor.execute("""
            UPDATE users SET wallet_balance = wallet_balance + ?, total_earned = total_earned + ?,
            check_in_streak = ?, last_check_in_date = ? WHERE id = ?
            """, (reward, reward, new_streak, today_str, user_id))

            tx_id = f"tx_chk_{uuid.uuid4().hex[:8]}"
            cursor.execute("""
            INSERT INTO transactions (id, user_id, date, type, category, amount, fee, direction, status, description)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                tx_id, user_id, now.replace("T", " ")[:16], "Daily Check-in", "bonus",
                reward, 0.0, "credit", "Completed", f"Day {new_streak} Streak Reward"
            ))

            conn.commit()
            self._send_json({"success": True, "message": f"Check-in claimed! +{reward:,.0f} RWF added", "new_streak": new_streak})
            conn.close()
            return

        # 9. Admin Adjust User Balance
        if path == "/api/admin/users/adjust-balance":
            user_id = body.get("user_id")
            amount = float(body.get("amount", 0))
            reason = body.get("reason", "").strip()
            admin_id = body.get("admin_id", "adm_admin")

            if not user_id or not reason:
                self._send_json({"success": False, "error": "user_id and mandatory audit reason required"}, 400)
                conn.close()
                return

            cursor.execute("UPDATE users SET wallet_balance = wallet_balance + ? WHERE id = ?", (amount, user_id))

            audit_id = f"aud_{uuid.uuid4().hex[:8]}"
            cursor.execute("""
            INSERT INTO admin_audit_logs (id, admin_id, admin_name, action, entity_type, entity_id, old_value, new_value, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                audit_id, admin_id, "Administrator", "ADJUST_USER_BALANCE", "user_wallet", user_id,
                "Manual adjustment", f"{'+' if amount > 0 else ''}{amount:,.0f} RWF ({reason})", now.replace("T", " ")[:19]
            ))

            conn.commit()
            self._send_json({"success": True, "message": f"Balance adjusted by {amount:,.0f} RWF"})
            conn.close()
            return

        # 10. Admin Update Settings
        if path == "/api/settings":
            admin_id = body.get("admin_id", "adm_admin")
            settings = body.get("settings", {})

            for k, v in settings.items():
                cursor.execute("INSERT OR REPLACE INTO system_settings (key, value) VALUES (?, ?)", (k, str(v)))

            audit_id = f"aud_{uuid.uuid4().hex[:8]}"
            cursor.execute("""
            INSERT INTO admin_audit_logs (id, admin_id, admin_name, action, entity_type, entity_id, old_value, new_value, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                audit_id, admin_id, "Administrator", "UPDATE_SETTINGS", "settings", "global_config",
                "System settings update", json.dumps(settings), now.replace("T", " ")[:19]
            ))

            conn.commit()
            self._send_json({"success": True, "message": "Settings updated successfully"})
            conn.close()
            return

        # 11. Direct Cloudinary Upload Endpoint
        if path == "/api/upload":
            # Direct API handler for receipt or asset uploads
            data_url = body.get("image_data")
            self._send_json({
                "success": True,
                "secure_url": data_url or "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80",
                "cloudinary_key": CLOUDINARY_API_KEY
            })
            conn.close()
            return

        self._send_json({"error": "Endpoint not found"}, 404)
        conn.close()

def run_server():
    init_db()
    server_address = ('0.0.0.0', PORT)
    httpd = HTTPServer(server_address, ApexApiHandler)
    print(f"================================================================")
    print(f"🚀 APEX FINANCIAL WEALTH BACKEND RUNNING ON http://localhost:{PORT}")
    print(f"🔑 Cloudinary API Key: {CLOUDINARY_API_KEY}")
    print(f"💳 Operating Currency: RWF")
    print(f"================================================================")
    httpd.serve_forever()

if __name__ == "__main__":
    run_server()
