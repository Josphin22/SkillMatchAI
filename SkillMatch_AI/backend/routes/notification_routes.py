from flask import Blueprint, request, jsonify, g
from database.db import get_db
from utils.auth_decorators import jwt_required

notification_bp = Blueprint('notifications', __name__)

@notification_bp.route('/', methods=['GET'])
@jwt_required
def get_notifications():
    user_id = g.user.get('user_id')
    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute('''
            SELECT notification_id, user_id, message, type, is_read, created_at 
            FROM notifications 
            WHERE user_id = ? 
            ORDER BY created_at DESC
        ''', (str(user_id),))
        rows = cursor.fetchall()
        result = []
        for r in rows:
            result.append({
                "notification_id": r['notification_id'],
                "user_id": r['user_id'],
                "message": r['message'],
                "type": r['type'],
                "is_read": bool(r['is_read']),
                "created_at": str(r['created_at'])
            })
        return jsonify(result), 200
    except Exception as e:
        print(f"Error fetching notifications: {e}")
        return jsonify({"error": "Failed to fetch notifications"}), 500

@notification_bp.route('/<int:notification_id>/read', methods=['PATCH'])
@jwt_required
def mark_read(notification_id):
    user_id = g.user.get('user_id')
    db = get_db()
    cursor = db.cursor()
    try:
        # Check ownership
        cursor.execute("SELECT user_id FROM notifications WHERE notification_id = ?", (notification_id,))
        row = cursor.fetchone()
        if not row:
            return jsonify({"error": "Notification not found"}), 404
        if str(row['user_id']) != str(user_id):
            return jsonify({"error": "Forbidden: You do not own this notification"}), 403

        cursor.execute('''
            UPDATE notifications 
            SET is_read = 1 
            WHERE notification_id = ? AND user_id = ?
        ''', (notification_id, str(user_id)))
        db.commit()
        return jsonify({"message": "Notification marked as read"}), 200
    except Exception as e:
        db.rollback()
        print(f"Error marking notification read: {e}")
        return jsonify({"error": "Failed to mark notification read"}), 500

@notification_bp.route('/read-all', methods=['PATCH'])
@jwt_required
def mark_all_read():
    user_id = g.user.get('user_id')
    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute('''
            UPDATE notifications 
            SET is_read = 1 
            WHERE user_id = ?
        ''', (str(user_id),))
        db.commit()
        return jsonify({"message": "All notifications marked as read"}), 200
    except Exception as e:
        db.rollback()
        print(f"Error marking all notifications read: {e}")
        return jsonify({"error": "Failed to mark all notifications read"}), 500
