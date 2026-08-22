import os
import jwt
from datetime import datetime, timedelta
import bcrypt
from flask import Blueprint, request, jsonify, g
from database.db import get_db
from utils.auth_decorators import is_valid_email, jwt_required, JWT_SECRET

import firebase_admin
from firebase_admin import credentials, auth

# Initialize Firebase Admin
try:
    if os.path.exists("firebase-service-key.json") and not firebase_admin._apps:
        cred = credentials.Certificate("firebase-service-key.json")
        firebase_admin.initialize_app(cred)
except Exception as e:
    print(f"Firebase Admin initialization skip/fail: {e}")

auth_bp = Blueprint('auth', __name__)

def create_jwt(user_id, email, role):
    payload = {
        'user_id': user_id,
        'email': email,
        'role': role.lower(),
        'iat': datetime.utcnow(),
        'exp': datetime.utcnow() + timedelta(days=1)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json or {}
    name = (data.get('name') or '').strip()
    email = (data.get('email') or '').strip().lower()
    password = data.get('password')
    role = (data.get('role') or 'candidate').strip().lower()
    
    if not name or not email or not password:
        return jsonify({"error": "Missing required fields: name, email, password"}), 400
        
    if not is_valid_email(email):
        return jsonify({"error": "Invalid email address format"}), 400

    if role not in ['candidate', 'recruiter']:
        return jsonify({"error": "Invalid role. Allowed roles: candidate, recruiter"}), 400

    if not isinstance(password, str) or len(password.strip()) < 6:
        return jsonify({"error": "Password must be at least 6 characters long"}), 400

    db = get_db()
    cursor = db.cursor()
    
    try:
        # Check if email already registered
        cursor.execute("SELECT user_id FROM users WHERE email = ?", (email,))
        if cursor.fetchone():
            return jsonify({"error": "Email already exists"}), 409

        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        # 1. Insert into unified users table
        cursor.execute(
            "INSERT INTO users (name, email, password_hash, role, provider) VALUES (?, ?, ?, ?, ?)",
            (name, email, hashed, role, 'local')
        )
        user_id = cursor.lastrowid
        
        # 2. Synchronize role profile tables
        if role == 'candidate':
            cursor.execute(
                """INSERT INTO candidates (candidate_id, name, email, password, provider) 
                   VALUES (?, ?, ?, ?, ?) 
                   ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), password=VALUES(password), provider=VALUES(provider)""",
                (user_id, name, email, hashed, 'local')
            )
            cursor.execute(
                "INSERT INTO candidate_profiles (candidate_id, skills) VALUES (?, ?) ON DUPLICATE KEY UPDATE candidate_id=candidate_id",
                (user_id, "")
            )
        else:
            cursor.execute(
                """INSERT INTO recruiters (recruiter_id, name, email, password, provider) 
                   VALUES (?, ?, ?, ?, ?) 
                   ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), password=VALUES(password), provider=VALUES(provider)""",
                (user_id, name, email, hashed, 'local')
            )
            
        db.commit()
        token = create_jwt(user_id, email, role)
        
        return jsonify({
            "message": "User registered successfully", 
            "user_id": user_id,
            "token": token,
            "role": role,
            "user": {
                "user_id": user_id,
                "name": name,
                "email": email,
                "role": role
            }
        }), 201
        
    except Exception as e:
        db.rollback()
        print(f"Error registering user: {e}")
        return jsonify({"error": f"Registration failed: {str(e)}"}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password')
    role = (data.get('role') or '').strip().lower()
    
    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400
        
    if not is_valid_email(email):
        return jsonify({"error": "Invalid email address format"}), 400

    db = get_db()
    cursor = db.cursor()
    
    try:
        cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
        user = cursor.fetchone()
        
        stored_hash = None
        user_id = None
        user_name = None
        user_role = None
        
        if user:
            stored_hash = user.get('password_hash')
            user_id = user['user_id']
            user_name = user['name']
            user_role = (user.get('role') or 'candidate').lower()
        else:
            if role == 'candidate':
                cursor.execute('SELECT * FROM candidates WHERE email = ?', (email,))
                row = cursor.fetchone()
                if row:
                    stored_hash = row['password']
                    user_id = row['candidate_id']
                    user_name = row['name']
                    user_role = 'candidate'
            else:
                cursor.execute('SELECT * FROM recruiters WHERE email = ?', (email,))
                row = cursor.fetchone()
                if row:
                    stored_hash = row['password']
                    user_id = row['recruiter_id']
                    user_name = row.get('name') or row.get('recruiter_name') or 'Recruiter'
                    user_role = 'recruiter'
                    
        if user_id and stored_hash and bcrypt.checkpw(password.encode('utf-8'), stored_hash.encode('utf-8')):
            # If role is explicitly provided in login request, ensure it matches account role
            if role and role != user_role:
                return jsonify({"error": f"Invalid role for this account. Registered as '{user_role}'"}), 403

            token = create_jwt(user_id, email, user_role)
            return jsonify({
                "message": "Login successful",
                "token": token,
                "user": {
                    "user_id": user_id,
                    "name": user_name,
                    "email": email,
                    "role": user_role
                }
            }), 200
            
        return jsonify({"error": "Invalid email or password"}), 401
        
    except Exception as e:
        print(f"Login error: {e}")
        return jsonify({"error": "Login failed due to a server error"}), 500

@auth_bp.route('/google', methods=['POST'])
def google_login():
    data = request.json or {}
    token = data.get('token')
    role = (data.get('role') or 'candidate').strip().lower()
    
    if not token:
        return jsonify({"error": "Missing Firebase token"}), 400
        
    if role not in ['candidate', 'recruiter']:
        return jsonify({"error": "Invalid role. Allowed roles: candidate, recruiter"}), 400

    try:
        # Verify Firebase Token and extract trusted server-verified claims
        decoded_token = auth.verify_id_token(token)
        email = decoded_token.get("email", "").strip().lower()
        name = decoded_token.get("name", "Google User")
        
        if not email or not is_valid_email(email):
            return jsonify({"error": "Google token does not contain a valid verified email address"}), 400
            
        db = get_db()
        cursor = db.cursor()
        
        cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
        user = cursor.fetchone()
        
        if not user:
            cursor.execute(
                "INSERT INTO users (name, email, role, provider) VALUES (?, ?, ?, ?)",
                (name, email, role, "google")
            )
            user_id = cursor.lastrowid
            
            if role == 'candidate':
                cursor.execute(
                    "INSERT INTO candidates (candidate_id, name, email, provider) VALUES (?, ?, ?, ?)",
                    (user_id, name, email, "google")
                )
                cursor.execute(
                    "INSERT INTO candidate_profiles (candidate_id, skills) VALUES (?, ?) ON DUPLICATE KEY UPDATE candidate_id=candidate_id",
                    (user_id, "")
                )
            else:
                cursor.execute(
                    "INSERT INTO recruiters (recruiter_id, name, email, provider) VALUES (?, ?, ?, ?)",
                    (user_id, name, email, "google")
                )
            db.commit()
        else:
            user_id = user['user_id']
            role = user['role']
            name = user['name']
            
        jwt_token = create_jwt(user_id, email, role)
        
        return jsonify({
            "status": "success",
            "token": jwt_token,
            "user": {
                "user_id": user_id,
                "name": name,
                "email": email,
                "role": role
            }
        }), 200
        
    except Exception as e:
        db.rollback()
        print(f"Error in Google Login: {e}")
        return jsonify({"error": f"Invalid token or authentication failed: {str(e)}"}), 401

@auth_bp.route('/me', methods=['GET'])
@jwt_required
def get_me():
    """Returns the authenticated user identity."""
    user_id = g.user.get('user_id')
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("SELECT user_id, name, email, role, provider, created_at FROM users WHERE user_id = ?", (user_id,))
    user = cursor.fetchone()
    
    if not user:
        return jsonify({"error": "User not found"}), 404
        
    return jsonify({
        "user": {
            "user_id": user['user_id'],
            "name": user['name'],
            "email": user['email'],
            "role": user['role'],
            "provider": user['provider'],
            "created_at": str(user.get('created_at', ''))
        }
    }), 200
