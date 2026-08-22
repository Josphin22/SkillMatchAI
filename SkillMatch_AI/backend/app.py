from flask import Flask
from flask_cors import CORS
from config import Config
from database.db import init_db
from routes.auth_routes import auth_bp
from routes.resume_routes import resume_bp
from routes.interview_routes import interview_bp
from routes.candidate_routes import candidate_bp
from routes.job_routes import job_bp
from routes.match_routes import match_bp
from routes.certificate_routes import cert_bp
from routes.notification_routes import notification_bp
import os

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Enable CORS with parameterized origins
    CORS(app, resources={r"/api/*": {"origins": Config.CORS_ORIGINS}})

    # Initialize Database
    init_db(app)

    # Register Blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(resume_bp, url_prefix='/api/resume')
    app.register_blueprint(interview_bp, url_prefix='/api/interview')
    app.register_blueprint(candidate_bp, url_prefix='/api/candidate')
    app.register_blueprint(job_bp, url_prefix='/api/jobs')
    app.register_blueprint(match_bp, url_prefix='/api/match')
    app.register_blueprint(cert_bp, url_prefix='/api/certificates')
    app.register_blueprint(notification_bp, url_prefix='/api/notifications')

    @app.route('/')
    def health_check():
        return {"status": "SkillMatch AI Backend Running"}

    # Production Global Error Handler (hides internal stack trace disclosures)
    @app.errorhandler(Exception)
    def handle_exception(e):
        if hasattr(e, 'code') and hasattr(e, 'description'):
            return {"error": e.description}, e.code
        # Log exception detail securely on server
        app.logger.error(f"Unhandled Exception: {str(e)}", exc_info=True)
        return {"error": "An unexpected server error occurred. Please try again later."}, 500

    return app

if __name__ == '__main__':
    app = create_app()
    # Parameterize Flask debug mode via environment variable
    debug_mode = os.environ.get('FLASK_DEBUG', 'False').lower() in ['true', '1']
    app.run(host='0.0.0.0', port=5000, debug=debug_mode)
