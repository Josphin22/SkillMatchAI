import os
import re
import jwt
from functools import wraps
from flask import request, jsonify, g
from config import Config

JWT_SECRET = os.environ.get('JWT_SECRET', 'super_secret_skillmatch_key_2026')

def is_valid_email(email):
    """Validate email format using standard regex."""
    if not email or not isinstance(email, str):
        return False
    pattern = r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$'
    return bool(re.match(pattern, email.strip()))

def decode_token(token):
    """Decode and verify JWT token."""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        return payload, None
    except jwt.ExpiredSignatureError:
        return None, "Invalid or expired authentication token"
    except jwt.InvalidTokenError:
        return None, "Invalid or expired authentication token"
    except Exception as e:
        return None, f"Authentication failed: {str(e)}"

def get_token_from_request():
    """Extract Bearer token from Authorization header or query parameter."""
    auth_header = request.headers.get('Authorization', '')
    if auth_header.startswith('Bearer '):
        return auth_header.split(' ', 1)[1].strip()
    
    # Fallback to query parameter if provided
    query_token = request.args.get('token')
    if query_token:
        return query_token.strip()
        
    return None

def jwt_required(f):
    """
    Decorator enforcing that requests have a valid JWT.
    Attaches the decoded token payload to `g.user`.
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        token = get_token_from_request()
        if not token:
            return jsonify({"error": "Authentication required. Missing Bearer token."}), 401
            
        payload, err = decode_token(token)
        if err:
            return jsonify({"error": err}), 401
            
        g.user = payload
        return f(*args, **kwargs)
    return decorated_function

def roles_required(*allowed_roles):
    """
    Decorator enforcing that the authenticated user has one of the allowed roles.
    """
    allowed = [r.lower() for r in allowed_roles]
    
    def decorator(f):
        @wraps(f)
        @jwt_required
        def decorated_function(*args, **kwargs):
            user_role = (g.user.get('role') or '').lower()
            if user_role not in allowed:
                return jsonify({
                    "error": f"Forbidden: You are not authorized to perform this action. Required role: {', '.join(allowed_roles)}"
                }), 403
            return f(*args, **kwargs)
        return decorated_function
    return decorator

def check_resource_ownership(resource_owner_id, allow_recruiter=False):
    """
    Check if the authenticated user owns the resource or has permitted access.
    Returns (True, None) if authorized, or (False, error_response_tuple) if forbidden.
    """
    if not hasattr(g, 'user') or not g.user:
        return False, (jsonify({"error": "Authentication required"}), 401)
        
    current_user_id = str(g.user.get('user_id'))
    current_role = (g.user.get('role') or '').lower()
    target_id = str(resource_owner_id)
    
    if current_user_id == target_id:
        return True, None
        
    if allow_recruiter and current_role == 'recruiter':
        return True, None
        
    return False, (jsonify({"error": "Access denied: You are not authorized to access this resource"}), 403)
