"""
Resume Parser & Section Detection Service for SkillMatch AI
Extracts readable text and structures from PDF, DOCX, and TXT files.
Detects standard and non-standard resume sections with tolerant heading recognition.
Provides meaningful validation errors for scanned, empty, or corrupted documents.
"""

import os
import re
import PyPDF2
from docx import Document

MAX_FILE_SIZE = 16 * 1024 * 1024  # 16 MB

# ---------------------------------------------------------
# 1. Section Header Patterns (Tolerant & Fuzzy)
# ---------------------------------------------------------
SECTION_PATTERNS = {
    "summary": [
        r'\b(?:professional\s+summary|career\s+summary|executive\s+summary|summary\s+of\s+qualifications?|profile\s+summary|professional\s+profile|personal\s+profile|career\s+objective|objective|about\s+me|overview)\b'
    ],
    "skills": [
        r'\b(?:technical\s+skills?|core\s+competencies|key\s+skills?|skills?\s*(?:&|and)\s*abilities|skills?\s*(?:&|and)\s*expertise|technologies|tools?\s*(?:&|and)\s*technologies|programming\s+languages?|technical\s+proficiencies|skills?|areas\s+of\s+expertise)\b'
    ],
    "experience": [
        r'\b(?:work\s+experience|professional\s+experience|employment\s+history|work\s+history|experience|relevant\s+experience|industry\s+experience|career\s+history|internships?|practical\s+experience)\b'
    ],
    "education": [
        r'\b(?:education|academic\s+background|academic\s+qualifications?|educational\s+qualifications?|academic\s+history|degrees?|qualifications?|education\s*(?:&|and)\s*credentials)\b'
    ],
    "projects": [
        r'\b(?:projects?|key\s+projects?|personal\s+projects?|academic\s+projects?|technical\s+projects?|notable\s+projects?|portfolio\s+projects?)\b'
    ],
    "certifications": [
        r'\b(?:certifications?|certificates?|licenses?\s*(?:&|and)\s*certifications?|professional\s+certifications?|courses?\s*(?:&|and)\s*certifications?|accreditations?)\b'
    ],
    "achievements": [
        r'\b(?:achievements?|awards?\s*(?:&|and)\s*honors?|honors?\s*(?:&|and)\s*awards?|key\s+achievements?|accomplishments?|publications?|patents?)\b'
    ],
    "languages": [
        r'\b(?:languages?|language\s+proficienc(?:y|ies)|spoken\s+languages?)\b'
    ],
    "interests": [
        r'\b(?:interests?|hobbies|activities|extracurricular\s+activities|volunteer\s+experience|volunteering)\b'
    ]
}

def clean_extracted_text(raw_text: str) -> str:
    """
    Cleans and normalizes extracted resume text.
    Preserves meaningful section breaks, casing, bullet markers, and technical symbols (+, #, ., -, /).
    """
    if not raw_text:
        return ""
        
    # Replace non-breaking spaces and non-printable control characters
    text = raw_text.replace('\u00a0', ' ').replace('\ufeff', '')
    text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]', ' ', text)
    
    # Normalize bullet characters to standard hyphen
    text = re.sub(r'[\u2022\u2023\u25E6\u2043\u2219\u25AA\u25CF\u25CB\u25A0\u25A1]', '\n- ', text)
    
    # Normalize carriage returns and line feeds
    text = text.replace('\r\n', '\n').replace('\r', '\n')
    
    # Collapse multiple blank lines into max 2
    text = re.sub(r'\n\s*\n\s*\n+', '\n\n', text)
    
    # Normalize inline whitespace (multiple spaces/tabs -> single space)
    lines = [re.sub(r'[ \t]+', ' ', line).strip() for line in text.split('\n')]
    
    cleaned = '\n'.join(line for line in lines if line)
    return cleaned.strip()

def extract_text(file_path: str) -> str:
    """
    Extracts and validates text from a resume document (PDF, DOCX, TXT).
    Raises ValueError with descriptive user-facing message on failure.
    """
    if not os.path.exists(file_path):
        raise ValueError("Resume file not found on server")
        
    file_size = os.path.getsize(file_path)
    if file_size == 0:
        raise ValueError("Uploaded file is empty (0 bytes). Please upload a valid resume.")
        
    if file_size > MAX_FILE_SIZE:
        raise ValueError("File size exceeds 16MB limit. Please upload a smaller file.")

    ext = os.path.splitext(file_path)[1].lower()
    raw_text = ""

    if ext == '.pdf':
        try:
            with open(file_path, 'rb') as f:
                reader = PyPDF2.PdfReader(f)
                num_pages = len(reader.pages)
                
                if num_pages == 0:
                    raise ValueError("PDF file contains no pages")
                    
                for idx, page in enumerate(reader.pages):
                    try:
                        page_text = page.extract_text() or ""
                        raw_text += page_text + "\n\n"
                    except Exception as pe:
                        print(f"Warning: Failed to extract page {idx+1}: {pe}")
                        continue
        except ValueError:
            raise
        except Exception as e:
            print(f"PDF extraction error for {file_path}: {e}")
            raise ValueError(f"Corrupted or password-protected PDF file: {str(e)}")

        cleaned = clean_extracted_text(raw_text)
        if len(cleaned) < 20:
            raise ValueError("Unable to extract readable text from this resume. Please upload a text-readable PDF or DOCX (not scanned images).")
        return cleaned

    elif ext in ['.docx', '.doc']:
        try:
            doc = Document(file_path)
            paragraphs_text = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
            
            # Also extract text from tables
            table_text = []
            for table in doc.tables:
                for row in table.rows:
                    row_cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                    if row_cells:
                        table_text.append(" | ".join(row_cells))
                        
            combined = "\n".join(paragraphs_text + table_text)
            cleaned = clean_extracted_text(combined)
            
            if len(cleaned) < 20:
                raise ValueError("The uploaded DOCX document contains no readable text. Please upload a valid resume.")
            return cleaned
        except ValueError:
            raise
        except Exception as e:
            print(f"DOCX extraction error for {file_path}: {e}")
            raise ValueError(f"Failed to read DOCX file. File may be corrupted: {str(e)}")

    elif ext == '.txt':
        try:
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                raw_text = f.read()
            cleaned = clean_extracted_text(raw_text)
            if len(cleaned) < 15:
                raise ValueError("The uploaded text file is empty or contains insufficient content.")
            return cleaned
        except ValueError:
            raise
        except Exception as e:
            raise ValueError(f"Failed to read text file: {str(e)}")

    else:
        raise ValueError(f"Unsupported file format '{ext}'. Please upload a PDF or DOCX file.")

def detect_resume_sections(text: str) -> dict:
    """
    Identifies and segments resume sections using tolerant fuzzy header matching.
    Returns:
    {
        "detected_sections": ["contact", "summary", "skills", "experience", ...],
        "section_content": {
            "contact": "...",
            "summary": "...",
            "skills": "...",
            "experience": "...",
            "education": "...",
            "projects": "...",
            "certifications": "...",
            "achievements": "...",
            "other": "..."
        }
    }
    """
    if not text:
        return {"detected_sections": [], "section_content": {}}

    lines = text.split('\n')
    
    # Store boundaries: (line_index, section_key, header_title)
    boundaries = []
    
    # Contact info is by default the top of the resume before the first detected section
    for idx, line in enumerate(lines):
        line_clean = line.strip()
        if not line_clean or len(line_clean) > 70:
            continue
            
        # Clean heading: remove leading numbers, colons, dashes, symbols
        heading_candidate = re.sub(r'^[\d.\-•*#\s]+', '', line_clean).rstrip(':-_—# ')
        heading_lower = heading_candidate.lower()
        
        # Check against all section patterns
        matched_sec = None
        for sec_key, patterns in SECTION_PATTERNS.items():
            for pat in patterns:
                # Require heading to match the pattern closely (either exact or as isolated phrase)
                if re.fullmatch(pat, heading_lower, re.IGNORECASE) or re.search(rf'^{pat}\s*[:\-]?$', heading_lower, re.IGNORECASE):
                    matched_sec = sec_key
                    break
            if matched_sec:
                break
                
        if matched_sec:
            boundaries.append((idx, matched_sec, heading_candidate))

    # Segment content according to identified boundaries
    sections = {}
    detected_keys = []
    
    if not boundaries:
        # If no explicit headings detected, treat whole text as general body
        sections["general"] = text
        return {
            "detected_sections": [],
            "section_content": sections
        }

    # Content before first heading is Contact / Header
    first_idx = boundaries[0][0]
    if first_idx > 0:
        contact_text = "\n".join(lines[:first_idx]).strip()
        if contact_text:
            sections["contact"] = contact_text
            detected_keys.append("contact")

    # Segment each section between boundaries
    for i in range(len(boundaries)):
        start_idx, sec_key, _ = boundaries[i]
        end_idx = boundaries[i + 1][0] if i + 1 < len(boundaries) else len(lines)
        
        sec_lines = lines[start_idx + 1:end_idx]
        sec_text = "\n".join(sec_lines).strip()
        
        if sec_key in sections:
            sections[sec_key] += "\n\n" + sec_text
        else:
            sections[sec_key] = sec_text
            detected_keys.append(sec_key)

    return {
        "detected_sections": detected_keys,
        "section_content": sections
    }
