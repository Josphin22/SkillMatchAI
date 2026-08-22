import uuid
import hashlib
import qrcode
import os
import json
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfgen import canvas
from reportlab.lib import colors

def generate_certificate_id():
    uid = uuid.uuid4().hex[:8].upper()
    return f"SMAI-2026-{uid}"

def generate_hash(data):
    hash_str = (
        f"{data.get('candidate_id', '')}"
        f"{data.get('certificate_id', '')}"
        f"{data.get('role', '')}"
        f"{data.get('final_score', '')}"
        f"{data.get('issued_date', '')}"
    )
    return hashlib.sha256(hash_str.encode()).hexdigest()

def generate_qr(cert_id):
    url = f"http://localhost:5173/verify/{cert_id}"
    qr = qrcode.make(url)
    os.makedirs('static/qrcodes', exist_ok=True)
    path = f"static/qrcodes/{cert_id}.png"
    qr.save(path)
    return path

def create_certificate_pdf(data, qr_path):
    os.makedirs('certificates', exist_ok=True)
    file_path = f"certificates/{data['certificate_id']}.pdf"
    
    # Use landscape A4 (842 x 595 pts)
    c = canvas.Canvas(file_path, pagesize=landscape(A4))
    width, height = landscape(A4)
    center_x = width / 2.0
    
    # Colors
    primary_blue = colors.HexColor('#0F172A') # Dark Navy
    gold_color = colors.HexColor('#D97706') # Amber/Gold
    dark_text = colors.HexColor('#1E293B')
    light_text = colors.HexColor('#64748B')
    
    # Elegant double border
    c.setStrokeColor(primary_blue)
    c.setLineWidth(4)
    c.rect(30, 30, width - 60, height - 60)
    
    c.setStrokeColor(gold_color)
    c.setLineWidth(1.5)
    c.rect(36, 36, width - 72, height - 72)
    
    # --- Top Section: Branding ---
    c.setFillColor(primary_blue)
    c.setFont("Helvetica-Bold", 28)
    c.drawCentredString(center_x, height - 90, "SkillMatch AI")
    
    c.setFillColor(gold_color)
    c.setFont("Helvetica-Bold", 10)
    c.drawCentredString(center_x, height - 110, "NEURAL TALENT EVALUATION AUTHORITY")
    
    # Separator
    c.setStrokeColor(colors.HexColor('#E2E8F0'))
    c.setLineWidth(1)
    c.line(center_x - 250, height - 130, center_x + 250, height - 130)
    
    # --- Title ---
    c.setFillColor(dark_text)
    c.setFont("Times-Bold", 24)
    c.drawCentredString(center_x, height - 175, "VERIFIED TALENT EVALUATION CERTIFICATE")
    
    # --- Candidate & Achievement ---
    c.setFillColor(light_text)
    c.setFont("Helvetica", 14)
    c.drawCentredString(center_x, height - 215, "This certifies that")
    
    c.setFillColor(primary_blue)
    c.setFont("Times-Bold", 36)
    c.drawCentredString(center_x, height - 260, data.get('candidate_name', 'CANDIDATE NAME').upper())
    
    c.setFillColor(light_text)
    c.setFont("Helvetica", 13)
    c.drawCentredString(center_x, height - 295, "has successfully completed the AI-powered recruitment evaluation")
    c.drawCentredString(center_x, height - 315, "and demonstrated professional competency for the role of")
    
    c.setFillColor(primary_blue)
    c.setFont("Helvetica-Bold", 15)
    c.drawCentredString(center_x, height - 340, data.get('role', 'N/A').upper())
    
    c.setFillColor(light_text)
    c.setFont("Helvetica", 12)
    c.drawCentredString(center_x, height - 360, "at")
    
    c.setFillColor(dark_text)
    c.setFont("Helvetica-Bold", 15)
    c.drawCentredString(center_x, height - 380, data.get('company', 'SkillMatch Open Network'))
    
    # Separator
    c.setStrokeColor(colors.HexColor('#E2E8F0'))
    c.line(center_x - 250, height - 410, center_x + 250, height - 410)
    
    # --- Evaluation Scores (Structured Panel) ---
    c.setFillColor(dark_text)
    c.setFont("Helvetica-Bold", 12)
    c.drawString(60, height - 445, "VERIFIED EVALUATION SCORES")
    
    score_y = height - 470
    c.setFont("Helvetica", 11)
    c.setFillColor(light_text)
    
    # Resume
    c.drawString(60, score_y, "Resume Screening Score")
    c.setFont("Helvetica-Bold", 11)
    c.setFillColor(dark_text)
    c.drawString(250, score_y, f"{data.get('resume_score', 0)}%")
    
    # Interview
    score_y -= 20
    c.setFont("Helvetica", 11)
    c.setFillColor(light_text)
    c.drawString(60, score_y, "AI Cognitive Interview Score")
    c.setFont("Helvetica-Bold", 11)
    c.setFillColor(dark_text)
    c.drawString(250, score_y, f"{data.get('interview_score', 0)}%")
    
    # Skill Match
    score_y -= 20
    c.setFont("Helvetica", 11)
    c.setFillColor(light_text)
    c.drawString(60, score_y, "Role Skill Match Score")
    c.setFont("Helvetica-Bold", 11)
    c.setFillColor(dark_text)
    c.drawString(250, score_y, f"{data.get('skill_score', 0)}%")
    
    # --- Skills Badge ---
    c.setFillColor(dark_text)
    c.setFont("Helvetica-Bold", 12)
    c.drawString(center_x - 50, height - 445, "CERTIFIED SKILLS CORE")
    
    skills = data.get('skills', [])
    if isinstance(skills, str):
        try:
            skills = json.loads(skills)
        except Exception:
            skills = [s.strip() for s in skills.split(',') if s.strip()]
            
    c.setFont("Helvetica", 10)
    c.setFillColor(light_text)
    skills_y = height - 470
    for idx, skill in enumerate(skills[:4]):
        c.drawString(center_x - 50, skills_y, f"• {skill}")
        skills_y -= 18

    # Final Rating Badge
    c.setFillColor(primary_blue)
    c.setFont("Helvetica-Bold", 16)
    c.drawCentredString(width - 150, height - 445, "OVERALL AI RATING")
    
    # Draw a gold circle badge for score
    c.setStrokeColor(gold_color)
    c.setFillColor(colors.HexColor('#FFFBEB')) # Light Gold
    c.setLineWidth(2)
    c.circle(width - 150, height - 495, 36, fill=True, stroke=True)
    
    c.setFillColor(gold_color)
    c.setFont("Helvetica-Bold", 22)
    c.drawCentredString(width - 150, height - 503, f"{data.get('final_score', 0)}%")
    
    # --- Bottom Verification Section ---
    c.setFont("Helvetica", 9)
    c.setFillColor(light_text)
    
    # Left Bottom - ID and Hash
    c.drawString(60, 90, f"Certificate ID: {data['certificate_id']}")
    c.drawString(60, 75, f"Verification URL: http://localhost:5173/verify/{data['certificate_id']}")
    c.drawString(60, 60, f"Issued Date: {data.get('issued_date', '')}")
    c.drawString(60, 45, f"Authenticity Hash: {data.get('verification_hash', '')[:48]}...")
    
    # Right Bottom - QR Code
    if os.path.exists(qr_path):
        c.drawImage(qr_path, width - 130, 45, width=75, height=75)
        
    c.save()
    return file_path
