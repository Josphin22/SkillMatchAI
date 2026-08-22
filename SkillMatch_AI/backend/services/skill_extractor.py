"""
Structured Resume Entity & Skill Extraction Service for SkillMatch AI
Extracts categorized canonical technical skills, contact details, structured experience with
quantifiable metrics detection, academic credentials, projects, certifications, and achievements.
"""

import re
import spacy
from services.resume_parser import detect_resume_sections

# ---------------------------------------------------------
# 1. Centralized Skill Taxonomy & Canonical Normalization Map
# ---------------------------------------------------------
SKILL_TAXONOMY = {
    "Programming Languages": {
        "Python": ["python", "python 3", "python3", "python programming", "py"],
        "JavaScript": ["javascript", "js", "ecmascript", "es6", "es2020", "vanilla js"],
        "TypeScript": ["typescript", "ts"],
        "Java": ["java", "core java", "java 8", "java 11", "java 17", "java 21"],
        "C#": ["c#", "c-sharp", "c sharp", "csharp"],
        "C++": ["c++", "cpp"],
        "C": ["c programming", "c language"],
        "Go": ["golang", "go lang", "go language"],
        "Rust": ["rust", "rustlang"],
        "PHP": ["php", "php7", "php8"],
        "Ruby": ["ruby", "ruby on rails", "rails"],
        "Swift": ["swift", "swiftui"],
        "Kotlin": ["kotlin", "android kotlin"],
        "Dart": ["dart", "flutter dart"],
        "R": ["r programming", "r language"],
        "Scala": ["scala"],
        "Shell Scripting": ["bash", "shell scripting", "powershell", "zsh", "shell script", "sh"],
        "SQL": ["sql", "structured query language", "pl/sql", "t-sql"]
    },
    "Frontend Frameworks & Libraries": {
        "React": ["react", "react.js", "reactjs", "react js"],
        "React Native": ["react native", "react-native"],
        "Next.js": ["next.js", "nextjs", "next js"],
        "Vue.js": ["vue", "vue.js", "vuejs", "vue 3", "vuex", "pinia"],
        "Angular": ["angular", "angularjs", "angular 2+"],
        "Svelte": ["svelte", "sveltekit"],
        "HTML5": ["html", "html5"],
        "CSS3": ["css", "css3"],
        "Tailwind CSS": ["tailwind", "tailwindcss", "tailwind css"],
        "Bootstrap": ["bootstrap", "bootstrap 5", "bootstrap 4"],
        "Sass": ["sass", "scss"],
        "Redux": ["redux", "redux toolkit", "rtk"],
        "Webpack": ["webpack", "vite", "babel", "rollup", "parcel"]
    },
    "Backend & APIs": {
        "Node.js": ["node.js", "nodejs", "node js"],
        "Express.js": ["express", "express.js", "expressjs"],
        "Django": ["django", "django rest framework", "drf"],
        "Flask": ["flask", "flask-restful"],
        "FastAPI": ["fastapi", "fast api"],
        "Spring Boot": ["spring boot", "springboot", "spring framework", "spring"],
        ".NET": [".net", "dotnet", ".net core", "asp.net", "asp.net core"],
        "NestJS": ["nestjs", "nest.js"],
        "GraphQL": ["graphql", "apollo graphql"],
        "REST APIs": ["rest api", "rest apis", "restful api", "restful apis", "restful web services"],
        "gRPC": ["grpc", "protobuf"],
        "Microservices": ["microservices", "microservice architecture", "micro-services"],
        "System Design": ["system design", "distributed systems", "software architecture"]
    },
    "Databases & Caching": {
        "PostgreSQL": ["postgresql", "postgres", "psql"],
        "MySQL": ["mysql"],
        "MongoDB": ["mongodb", "mongo"],
        "Redis": ["redis", "redis cache"],
        "SQLite": ["sqlite", "sqlite3"],
        "Oracle Database": ["oracle database", "oracle db"],
        "Cassandra": ["cassandra", "apache cassandra"],
        "DynamoDB": ["dynamodb", "amazon dynamodb"],
        "Elasticsearch": ["elasticsearch", "elastic search", "elk stack"],
        "Firebase": ["firebase", "firestore", "firebase auth"],
        "Supabase": ["supabase"]
    },
    "Cloud & DevOps": {
        "AWS": ["aws", "amazon web services", "ec2", "s3", "lambda", "cloudfront", "rds", "cloudwatch", "iam"],
        "Azure": ["azure", "microsoft azure", "azure devops"],
        "GCP": ["gcp", "google cloud", "google cloud platform", "google compute engine"],
        "Docker": ["docker", "dockerfile", "docker compose", "containerization"],
        "Kubernetes": ["kubernetes", "k8s", "helm"],
        "Terraform": ["terraform", "iac", "infrastructure as code"],
        "Ansible": ["ansible"],
        "Jenkins": ["jenkins", "jenkins ci"],
        "CI/CD": ["ci/cd", "cicd", "ci cd", "continuous integration", "continuous deployment", "github actions", "gitlab ci"],
        "Git": ["git", "github", "gitlab", "bitbucket", "version control"],
        "Linux": ["linux", "ubuntu", "debian", "centos", "redhat", "unix"],
        "Nginx": ["nginx"],
        "Apache": ["apache", "apache http"]
    },
    "AI, ML & Data Science": {
        "Machine Learning": ["machine learning", "ml", "supervised learning", "unsupervised learning"],
        "Deep Learning": ["deep learning", "dl", "neural networks", "cnn", "rnn", "lstm"],
        "NLP": ["nlp", "natural language processing", "spacy", "nltk", "transformers", "bert", "llm", "large language models", "generative ai"],
        "Computer Vision": ["computer vision", "cv", "opencv"],
        "TensorFlow": ["tensorflow", "tf"],
        "PyTorch": ["pytorch", "torch"],
        "Scikit-Learn": ["scikit-learn", "sklearn"],
        "Pandas": ["pandas"],
        "NumPy": ["numpy"],
        "Data Analysis": ["data analysis", "data analytics", "data visualization", "eda"],
        "Power BI": ["power bi", "powerbi"],
        "Tableau": ["tableau"]
    },
    "Testing & Methodologies": {
        "Unit Testing": ["unit testing", "jest", "pytest", "mocha", "junit", "cypress", "selenium", "integration testing"],
        "Agile/Scrum": ["agile", "scrum", "kanban", "jira", "sprint planning"],
        "Design Patterns": ["design patterns", "oop", "object oriented programming", "solid principles"],
        "Problem Solving": ["problem solving", "data structures", "algorithms", "dsa", "leetcode"]
    }
}

# Inverted index for O(1) canonical resolution and category lookup
ALIAS_TO_CANONICAL = {}
CANONICAL_TO_CATEGORY = {}
ALL_CANONICAL_SKILLS = set()

for category, skill_dict in SKILL_TAXONOMY.items():
    for canonical, aliases in skill_dict.items():
        ALL_CANONICAL_SKILLS.add(canonical)
        CANONICAL_TO_CATEGORY[canonical] = category
        ALIAS_TO_CANONICAL[canonical.lower()] = canonical
        for alias in aliases:
            ALIAS_TO_CANONICAL[alias.lower()] = canonical

def normalize_skill(skill_str: str) -> str:
    """
    Resolves any skill string or alias to its canonical normalized representation.
    """
    if not skill_str:
        return ""
    clean = skill_str.strip()
    return ALIAS_TO_CANONICAL.get(clean.lower(), clean.title())

def parse_skills_input(skills_input) -> list:
    """
    Parses and canonicalizes skills from string, list, set, or tuple.
    """
    if not skills_input:
        return []
    if isinstance(skills_input, str):
        raw_list = [s.strip() for s in skills_input.replace('\n', ',').split(',') if s.strip()]
    elif isinstance(skills_input, (list, set, tuple)):
        raw_list = [str(s).strip() for s in skills_input if str(s).strip()]
    else:
        raw_list = []

    normalized_list = []
    for s in raw_list:
        norm = normalize_skill(s)
        if norm and norm not in normalized_list:
            normalized_list.append(norm)
    return normalized_list

# ---------------------------------------------------------
# 2. spaCy Model Initialization (Loaded once globally)
# ---------------------------------------------------------
try:
    nlp = spacy.load("en_core_web_sm")
except Exception:
    nlp = spacy.blank("en")

# ---------------------------------------------------------
# 3. Contact Information Extraction
# ---------------------------------------------------------
EMAIL_REGEX = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b'
PHONE_REGEX = r'(?:\+?\d{1,3}[-.\s]*)?(?:\(?\d{2,4}\)?[-.\s]*)?\d{3,4}[-.\s]*\d{4}\b|\b\d{10}\b|\b\d{5}[-\s]\d{5}\b'
LINKEDIN_REGEX = r'(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in\/|profile\/view\?id=)([a-zA-Z0-9_\-]+)'
GITHUB_REGEX = r'(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_\-]+)'
PORTFOLIO_REGEX = r'(?:https?:\/\/)?(?:www\.)?([a-zA-Z0-9_\-]+\.(?:vercel\.app|netlify\.app|github\.io|dev|io|tech|me|org|com))'

def extract_contact_info(text: str) -> dict:
    """
    Extracts candidate name, email, phone, LinkedIn, GitHub, portfolio, and location.
    """
    contact = {
        "name": "",
        "email": "",
        "phone": "",
        "linkedin": "",
        "github": "",
        "portfolio": "",
        "location": ""
    }
    if not text:
        return contact

    lines = [l.strip() for l in text.split('\n') if l.strip()]

    # 1. Email Extraction
    email_match = re.search(EMAIL_REGEX, text)
    if email_match:
        contact["email"] = email_match.group(0).lower()

    # 2. Phone Extraction
    phone_match = re.search(PHONE_REGEX, text)
    if phone_match:
        contact["phone"] = phone_match.group(0).strip()

    # 3. LinkedIn Extraction
    linkedin_match = re.search(LINKEDIN_REGEX, text, re.IGNORECASE)
    if linkedin_match:
        contact["linkedin"] = f"https://linkedin.com/in/{linkedin_match.group(1)}"
    elif "linkedin.com" in text.lower():
        contact["linkedin"] = "LinkedIn Profile Detected"

    # 4. GitHub Extraction
    github_match = re.search(GITHUB_REGEX, text, re.IGNORECASE)
    if github_match:
        contact["github"] = f"https://github.com/{github_match.group(1)}"
    elif "github.com" in text.lower():
        contact["github"] = "GitHub Profile Detected"

    # 5. Portfolio Extraction
    portfolio_match = re.search(PORTFOLIO_REGEX, text, re.IGNORECASE)
    if portfolio_match:
        contact["portfolio"] = portfolio_match.group(0)

    # 6. Name Extraction (Heuristic + NER)
    if lines:
        for candidate_line in lines[:3]:
            # Skip lines containing email, phone, http, or section keywords
            if "@" in candidate_line or "http" in candidate_line.lower() or "resume" in candidate_line.lower() or "curriculum" in candidate_line.lower():
                continue
            cleaned_line = re.sub(r'[^a-zA-Z\s.]', '', candidate_line).strip()
            words = cleaned_line.split()
            if 1 <= len(words) <= 4 and all(w[0].isupper() for w in words if w):
                contact["name"] = cleaned_line
                break

    # Fallback to spaCy PERSON entity if name not found in header
    if not contact["name"]:
        doc = nlp("\n".join(lines[:5]))
        for ent in doc.ents:
            if ent.label_ == "PERSON" and len(ent.text.split()) <= 4:
                contact["name"] = ent.text.strip()
                break

    return contact

# ---------------------------------------------------------
# 4. Categorized Skill Extraction (Boundary-Safe)
# ---------------------------------------------------------
SHORT_SKILLS_BOUNDARY = {'c', 'r', 'go', 'js', 'ts', 'ml', 'dl', 'cv', 'ci cd', 'ci/cd', '.net', 'c#', 'c++'}

def extract_skills(text: str) -> list:
    """
    Extracts all canonical technical skills from text using boundary-safe matching.
    Prevents false positives on short words.
    """
    if not text:
        return []

    extracted_canonical = set()
    text_lower = " " + text.lower() + " "

    for category, skill_dict in SKILL_TAXONOMY.items():
        for canonical, aliases in skill_dict.items():
            all_variations = [canonical.lower()] + [a.lower() for a in aliases]
            
            for var in all_variations:
                if var in SHORT_SKILLS_BOUNDARY:
                    escaped = re.escape(var)
                    pattern = rf'(?:^|[\s,;()\[\]{{}}/|:\-\n]){escaped}(?:[\s,;()\[\]{{}}/|:\-\n]|$)'
                else:
                    escaped = re.escape(var)
                    pattern = rf'\b{escaped}\b'

                if re.search(pattern, text_lower, re.IGNORECASE):
                    extracted_canonical.add(canonical)
                    break

    return sorted(list(extracted_canonical))

def extract_skills_categorized(text: str) -> dict:
    """
    Extracts skills and groups them by taxonomy categories.
    """
    all_skills = extract_skills(text)
    categorized = {cat: [] for cat in SKILL_TAXONOMY.keys()}
    categorized["Other"] = []

    for skill in all_skills:
        cat = CANONICAL_TO_CATEGORY.get(skill)
        if cat and cat in categorized:
            categorized[cat].append(skill)
        else:
            categorized["Other"].append(skill)

    # Filter out empty categories
    filtered_cat = {k: v for k, v in categorized.items() if len(v) > 0}

    return {
        "all": all_skills,
        "by_category": filtered_cat,
        "count": len(all_skills)
    }

# ---------------------------------------------------------
# 5. Experience Extraction & Quantifiable Metric Detection
# ---------------------------------------------------------
METRIC_PATTERNS = [
    r'\b\d+(?:\.\d+)?%\s*(?:increase|reduction|improvement|growth|boost|drop|faster|decrease)?\b',
    r'\$\s*\d+(?:,\d+)*(?:\.\d+)?[kKmMbB]?\b',
    r'\b\d+x\s*(?:faster|speedup|scale|throughput)?\b',
    r'\b\d+\s*(?:k|million|billion|users|customers|requests|transactions|rps|qps|ms|seconds|minutes|hours)\b',
    r'\breduced\s+[a-zA-Z\s]+\s+by\s+\d+%\b',
    r'\boptimized\s+[a-zA-Z\s]+\s+by\s+\d+%\b',
    r'\bscaled\s+[a-zA-Z\s]+\s+to\s+\d+\b'
]

ACTION_VERBS = [
    "developed", "implemented", "designed", "architected", "built", "spearheaded",
    "engineered", "optimized", "refactored", "created", "led", "managed", "deployed",
    "automated", "streamlined", "enhanced", "migrated", "reduced", "increased"
]

JOB_TITLES = [
    "software engineer", "frontend developer", "backend developer", "full stack developer",
    "fullstack developer", "full stack engineer", "web developer", "data scientist",
    "data engineer", "data analyst", "machine learning engineer", "ai engineer",
    "devops engineer", "cloud architect", "cloud engineer", "qa engineer", "qa analyst",
    "system administrator", "mobile developer", "android developer", "ios developer",
    "ui/ux designer", "product manager", "project manager", "technical lead", "tech lead",
    "engineering manager", "software development engineer", "sde", "sde i", "sde ii",
    "senior software engineer", "lead developer", "intern", "software intern"
]

def extract_experience_detailed(text: str, exp_section_text: str = "") -> list:
    """
    Extracts structured experience entries, dates, company names, job titles,
    and identifies quantifiable business achievements.
    """
    source_text = exp_section_text if exp_section_text else text
    if not source_text:
        return []

    lines = [l.strip() for l in source_text.split('\n') if l.strip()]
    entries = []
    current_entry = None

    date_range_pat = r'\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|January|February|March|April|May|June|July|August|September|October|November|December)?\.?\s*(?:20\d{2}|19\d{2})\s*(?:-|–|to)\s*(?:Present|Current|Now|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|January|February|March|April|May|June|July|August|September|October|November|December)?\.?\s*(?:20\d{2}|19\d{2}))\b'

    for line in lines:
        line_lower = line.lower()
        
        # Check if this line introduces a new role / company
        has_date = bool(re.search(date_range_pat, line, re.IGNORECASE))
        has_title = any(re.search(rf'\b{re.escape(t)}\b', line_lower) for t in JOB_TITLES)

        if has_title or (has_date and len(line) < 120):
            if current_entry and (current_entry["bullets"] or current_entry["title"]):
                entries.append(current_entry)
            
            # Detect title from line
            detected_title = "Software Engineer"
            for t in JOB_TITLES:
                if re.search(rf'\b{re.escape(t)}\b', line_lower):
                    detected_title = t.title()
                    break

            # Detect company
            comp_match = re.search(r'(?:at|@|,)\s*([A-Za-z0-9\s&]+?)(?:\s*\(|\s*-|\s*\||\s*20\d{2}|$)', line)
            comp_name = comp_match.group(1).strip() if comp_match else "Organization"
            if len(comp_name) > 40:
                comp_name = comp_name[:40]

            date_match = re.search(date_range_pat, line, re.IGNORECASE)
            date_str = date_match.group(0) if date_match else ""

            current_entry = {
                "title": detected_title,
                "company": comp_name,
                "dates": date_str,
                "bullets": [],
                "metrics_found": [],
                "skills_demonstrated": []
            }
        elif current_entry:
            # Bullet point or responsibility line
            clean_bullet = line.lstrip('-•* \t')
            if len(clean_bullet) > 10:
                current_entry["bullets"].append(clean_bullet)
                
                # Check for metrics in this bullet
                for mp in METRIC_PATTERNS:
                    m_matches = re.findall(mp, clean_bullet, re.IGNORECASE)
                    for m in m_matches:
                        if m not in current_entry["metrics_found"]:
                            current_entry["metrics_found"].append(m)

                # Check for skills in this bullet
                bullet_skills = extract_skills(clean_bullet)
                for bs in bullet_skills:
                    if bs not in current_entry["skills_demonstrated"]:
                        current_entry["skills_demonstrated"].append(bs)

    if current_entry and (current_entry["bullets"] or current_entry["title"]):
        entries.append(current_entry)

    # If no structured entries could be isolated by line boundaries, fallback to summary detection
    if not entries:
        all_metrics = []
        for mp in METRIC_PATTERNS:
            all_metrics.extend(re.findall(mp, source_text, re.IGNORECASE))
            
        entries.append({
            "title": "Software Engineer" if any(t in source_text.lower() for t in JOB_TITLES) else "Technical Professional",
            "company": "Professional Experience",
            "dates": "",
            "bullets": [l for l in lines if len(l) > 20][:5],
            "metrics_found": list(set(all_metrics)),
            "skills_demonstrated": extract_skills(source_text)[:6]
        })

    return entries

def extract_experience(text: str) -> str:
    """
    Returns clean experience summary string for compatibility.
    """
    if not text:
        return "Entry Level / Fresher"

    text_lower = text.lower()
    
    # 1. Search for explicit experience duration (e.g. "4+ years of experience", "3 yrs experience")
    exp_year_pattern = r'\b(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)\s*(?:of)?\s*(?:professional|industry|software)?\s*(?:experience|exp)?\b'
    year_match = re.search(exp_year_pattern, text_lower)
    
    total_years = None
    if year_match:
        try:
            total_years = float(year_match.group(1))
        except ValueError:
            pass

    # 2. Search for Job Titles
    detected_titles = []
    for title in JOB_TITLES:
        if re.search(rf'\b{re.escape(title)}\b', text_lower):
            detected_titles.append(title.title())

    if detected_titles:
        primary_title = detected_titles[0]
        if total_years is not None:
            return f"{primary_title} ({int(total_years) if total_years.is_integer() else total_years} Years Experience)"
        return f"{primary_title}"
    elif total_years is not None:
        return f"{int(total_years) if total_years.is_integer() else total_years} Years Experience"
    elif "experience" in text_lower or "employment" in text_lower or "work history" in text_lower:
        return "Professional Experience Detected"
        
    return "Entry Level / Fresher"

# ---------------------------------------------------------
# 6. Education Extraction
# ---------------------------------------------------------
DEGREE_PATTERNS = [
    (r'\b(?:b\.?tech(?:nology)?|b\.?e\.?|bachelor(?:\'s)?\s+(?:of\s+)?(?:technology|engineering|science|arts|computer applications|commerce|business))\b', "Bachelor's Degree"),
    (r'\b(?:m\.?tech(?:nology)?|m\.?e\.?|master(?:\'s)?\s+(?:of\s+)?(?:technology|engineering|science|arts|computer applications|business administration))\b', "Master's Degree"),
    (r'\b(?:b\.?sc\.?|bca|m\.?sc\.?|mca|mba|ph\.?d|doctor\s+of\s+philosophy|diploma)\b', "Degree / Diploma")
]

INSTITUTION_KEYWORDS = [
    "university", "institute", "college", "academy", "school of",
    "iit", "nit", "iiit", "bits", "stanford", "mit", "harvard", "oxford", "polytechnic"
]

FIELD_KEYWORDS = [
    "computer science", "information technology", "software engineering",
    "data science", "artificial intelligence", "electrical engineering", "electronics",
    "mechanical engineering", "civil engineering", "mathematics", "physics", "cybersecurity"
]

def extract_education_detailed(text: str, edu_section_text: str = "") -> list:
    """
    Extracts structured academic qualifications (Degree, Institution, Field, Year, CGPA).
    """
    source_text = edu_section_text if edu_section_text else text
    if not source_text:
        return []

    lines = [l.strip() for l in source_text.split('\n') if l.strip()]
    education_entries = []

    year_pat = r'\b(20\d{2}|19\d{2})\b'
    cgpa_pat = r'\b(?:cgpa|gpa|percentage|score)?\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(?:\/|out of)?\s*(?:10|4|100)?%?\b'

    for line in lines:
        line_clean = line.strip()
        matched_degree = None
        for deg_pat, deg_label in DEGREE_PATTERNS:
            match = re.search(deg_pat, line_clean, re.IGNORECASE)
            if match:
                matched_degree = match.group(0).strip()
                break

        has_institution = any(kw in line_clean.lower() for kw in INSTITUTION_KEYWORDS)
        
        if matched_degree or has_institution:
            # Extract year
            years = re.findall(year_pat, line_clean)
            grad_year = years[-1] if years else None

            # Extract field of study
            field = ""
            for fk in FIELD_KEYWORDS:
                if fk in line_clean.lower():
                    field = fk.title()
                    break

            # Extract CGPA
            cgpa_match = re.search(cgpa_pat, line_clean, re.IGNORECASE)
            cgpa = cgpa_match.group(1) if cgpa_match else None

            education_entries.append({
                "degree": matched_degree.title() if matched_degree else "Degree",
                "institution": line_clean[:80],
                "field": field or "Computer Science / Engineering",
                "graduation_year": grad_year,
                "cgpa": cgpa
            })

    if not education_entries and any(kw in source_text.lower() for kw in INSTITUTION_KEYWORDS):
        for line in lines:
            if any(kw in line.lower() for kw in INSTITUTION_KEYWORDS):
                education_entries.append({
                    "degree": "Academic Degree",
                    "institution": line[:80],
                    "field": "Engineering / Science",
                    "graduation_year": None,
                    "cgpa": None
                })
                break

    return education_entries

def extract_education(text: str) -> str:
    """
    Returns clean education summary string for compatibility.
    """
    entries = extract_education_detailed(text)
    if entries:
        first = entries[0]
        return f"{first['degree']} - {first['institution']}"[:120]
    return ""

# ---------------------------------------------------------
# 7. Projects Extraction
# ---------------------------------------------------------
def extract_projects_detailed(text: str, proj_section_text: str = "") -> list:
    """
    Extracts structured personal and professional projects.
    """
    source_text = proj_section_text if proj_section_text else text
    if not source_text:
        return []

    lines = [l.strip() for l in source_text.split('\n') if l.strip()]
    projects = []
    current_proj = None

    for line in lines:
        # Check if line looks like a project title
        if line.startswith(('#', '●', '•', '*', '-')) or len(line) < 60:
            clean_title = line.lstrip('#●•*- \t').split(' - ')[0].split(' | ')[0].strip()
            if 3 < len(clean_title) < 50 and not clean_title.lower().startswith(('developed', 'implemented', 'responsible')):
                if current_proj and (current_proj["description"] or current_proj["technologies"]):
                    projects.append(current_proj)
                    
                proj_skills = extract_skills(line)
                current_proj = {
                    "title": clean_title,
                    "description": "",
                    "technologies": proj_skills,
                    "metrics_found": []
                }
                continue

        if current_proj:
            current_proj["description"] += " " + line
            line_skills = extract_skills(line)
            for s in line_skills:
                if s not in current_proj["technologies"]:
                    current_proj["technologies"].append(s)
            for mp in METRIC_PATTERNS:
                matches = re.findall(mp, line, re.IGNORECASE)
                for m in matches:
                    if m not in current_proj["metrics_found"]:
                        current_proj["metrics_found"].append(m)

    if current_proj and (current_proj["description"] or current_proj["technologies"]):
        projects.append(current_proj)

    return projects

# ---------------------------------------------------------
# 8. Certification Extraction
# ---------------------------------------------------------
CERTIFICATION_PATTERNS = [
    (r'aws\s+certified\s+[a-zA-Z\s]+', "AWS", "AWS Certified Professional"),
    (r'microsoft\s+certified[a-zA-Z\s:]+', "Microsoft", "Microsoft Certified Professional"),
    (r'google\s+cloud\s+certified[a-zA-Z\s]+', "Google Cloud", "Google Cloud Certified"),
    (r'certified\s+kubernetes\s+[a-zA-Z\s]+|\bcka\b|\bckad\b', "CNCF", "Certified Kubernetes Administrator"),
    (r'\bpmp\b|project\s+management\s+professional', "PMI", "PMP Certification"),
    (r'certified\s+scrum\s+master|\bcsm\b', "Scrum Alliance", "Certified Scrum Master"),
    (r'cisco\s+certified|\bccna\b|\bccnp\b', "Cisco", "Cisco Certified (CCNA/CCNP)"),
    (r'comptia\s+(?:security\+|network\+|a\+)', "CompTIA", "CompTIA Certification"),
    (r'oracle\s+certified\s+[a-zA-Z\s]+', "Oracle", "Oracle Certified Professional")
]

def extract_certifications_detailed(text: str, cert_section_text: str = "") -> list:
    """
    Extracts recognized professional industry certifications with issuer info.
    """
    source_text = cert_section_text if cert_section_text else text
    if not source_text:
        return []

    certs = []
    for pattern, issuer, default_name in CERTIFICATION_PATTERNS:
        match = re.search(pattern, source_text, re.IGNORECASE)
        if match:
            matched_str = match.group(0).strip()
            # Retain proper uppercase acronyms
            formatted_name = matched_str.title()[:80]
            for acro in ["AWS", "CKA", "CKAD", "PMP", "CSM", "CCNA", "CCNP", "GCP", "API", "AI", "ML"]:
                formatted_name = re.sub(rf'\b{acro.title()}\b', acro, formatted_name, flags=re.IGNORECASE)
            certs.append({
                "name": formatted_name,
                "issuer": issuer,
                "verified": True
            })
    return certs

def extract_certifications(text: str) -> list:
    """
    Returns clean list of certification strings for compatibility.
    """
    certs = extract_certifications_detailed(text)
    return [c["name"] for c in certs]

# ---------------------------------------------------------
# 9. Structured Resume Integration (Core Representation)
# ---------------------------------------------------------
def extract_structured_resume(text: str) -> dict:
    """
    Converts extracted resume text into a fully structured, normalized JSON representation.
    """
    if not text:
        return {
            "contact": extract_contact_info(""),
            "summary": "",
            "skills": {"all": [], "by_category": {}, "count": 0},
            "experience": [],
            "education": [],
            "projects": [],
            "certifications": [],
            "achievements": [],
            "detected_sections": [],
            "raw_word_count": 0
        }

    # 1. Section Segmentation
    sections_res = detect_resume_sections(text)
    detected_sections = sections_res.get("detected_sections", [])
    sec_content = sections_res.get("section_content", {})

    # 2. Extract Entities per Section
    contact = extract_contact_info(sec_content.get("contact", text[:500]))
    summary = sec_content.get("summary", "").strip()
    
    # If summary not explicitly identified by section header, check first paragraph after contact
    if not summary and len(text.split('\n\n')) > 1:
        first_p = text.split('\n\n')[1].strip()
        if 50 < len(first_p) < 500 and not any(kw in first_p.lower() for kw in ["education", "skills", "experience"]):
            summary = first_p

    skills_data = extract_skills_categorized(text)
    experience_list = extract_experience_detailed(text, sec_content.get("experience", ""))
    education_list = extract_education_detailed(text, sec_content.get("education", ""))
    projects_list = extract_projects_detailed(text, sec_content.get("projects", ""))
    certifications_list = extract_certifications_detailed(text, sec_content.get("certifications", ""))
    
    # Achievements / Awards
    achievements = []
    ach_text = sec_content.get("achievements", "")
    if ach_text:
        achievements = [l.lstrip('-•* \t') for l in ach_text.split('\n') if len(l.strip()) > 10][:5]

    words = text.split()

    return {
        "contact": contact,
        "summary": summary,
        "skills": skills_data,
        "experience": experience_list,
        "education": education_list,
        "projects": projects_list,
        "certifications": certifications_list,
        "achievements": achievements,
        "detected_sections": detected_sections,
        "raw_word_count": len(words),
        "raw_char_count": len(text)
    }
