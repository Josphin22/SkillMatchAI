// src/ai/recommendationEngine.js

const COURSE_CATALOG = {
    "AWS": { title: "AWS Cloud Practitioner Essentials", provider: "Coursera", url: "https://coursera.org/aws" },
    "Docker": { title: "Docker for Developers", provider: "Udemy", url: "https://udemy.com/docker" },
    "Python": { title: "Python for Data Science", provider: "SkillMatch AI Academy", url: "#" },
    "React": { title: "Advanced React Patterns", provider: "Frontend Masters", url: "#" },
    "SQL": { title: "SQL for Business Analysis", provider: "DataCamp", url: "#" },
    "Machine Learning": { title: "Machine Learning Foundations", provider: "Stanford / Coursera", url: "#" }
};

/**
 * Generates course recommendations based on missing skills.
 * @param {Array<string>} missingSkills 
 * @returns {Array<object>} Recommended courses
 */
export const generateRecommendations = (missingSkills) => {
    let recommendations = [];

    missingSkills.forEach(skill => {
        // Attempt case-insensitive match against dictionary keys
        const match = Object.keys(COURSE_CATALOG).find(c => c.toLowerCase() === skill.toLowerCase());
        if (match) {
            recommendations.push(COURSE_CATALOG[match]);
        } else {
            // Fallback suggestion
            recommendations.push({
                title: `Learn ${skill}`,
                provider: "SkillMatch AI Recommendations",
                url: "#"
            });
        }
    });

    return recommendations;
};
