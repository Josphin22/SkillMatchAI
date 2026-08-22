skills_db = ["Python","Java","SQL","Machine Learning","AWS","Docker", "React", "Node.js", "C++", "C#", "Go", "NLP", "Deep Learning", "Git", "Kubernetes", "Figma", "Redux", "GraphQL"]

def extract_skills(text):
    found = []
    
    for skill in skills_db:
        if skill.lower() in text.lower():
            found.append(skill)
            
    return found
