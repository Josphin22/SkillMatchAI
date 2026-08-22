// src/ai/resumeParser.js

// Mock list of skills we look for in resumes
const SKILL_DICTIONARY = [
    "Python", "React", "SQL", "AWS", "Docker", "Machine Learning",
    "Node.js", "JavaScript", "TypeScript", "Java", "C++", "C#",
    "Django", "Flask", "Spring Boot", "GraphQL", "MongoDB", "PostgreSQL",
    "Angular", "Vue", "Kubernetes", "Redis", "Elasticsearch", "CI/CD",
    "Jenkins", "Git", "REST APIs", "System Design", "Microservices"
];

/**
 * Simulates an AI parsing a resume document (text).
 * Extracts skills, guessestm experience and education.
 * @param {string} resumeText - The raw text of the resume
 * @returns {object} Extracted data
 */
export const parseResume = async (resumeText) => {
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1500));

    const textLower = resumeText.toLowerCase();

    // Extract matching keywords
    const extractedSkills = SKILL_DICTIONARY.filter(skill =>
        textLower.includes(skill.toLowerCase())
    );

    // Basic heuristic for experience
    let experience = "Entry Level";
    const yearsMatch = textLower.match(/(\d+)[\s+]*(year|yr)s?[\s+]*(of)?[\s+]*(experience|exp)/);
    if (yearsMatch) {
        const years = parseInt(yearsMatch[1]);
        if (years > 5) experience = "Senior Level";
        else if (years > 2) experience = "Mid Level";
        else experience = `${years} years`;
    } else if (textLower.includes("senior") || textLower.includes("lead")) {
        experience = "Senior Level";
    }

    // Basic heuristic for education
    let education = "High School / N/A";
    if (textLower.includes("master") || textLower.includes("m.s.") || textLower.includes("m.c.a")) {
        education = "Master's Degree";
    } else if (textLower.includes("bachelor") || textLower.includes("b.s.") || textLower.includes("b.tech") || textLower.includes("b.e.")) {
        education = "Bachelor's Degree";
    }

    return {
        skills: extractedSkills,
        experience,
        education,
        parsedAt: new Date().toISOString()
    };
};
