// src/ai/skillMatcher.js

/**
 * AI-Job Matching Engine simulation.
 * Calculates job match score based on candidate skills vs job requirements.
 * @param {Array<string>} candidateSkills
 * @param {Array<string>} jobRequiredSkills
 * @returns {object} Match score, matched skills, missing skills
 */
export const calculateMatchScore = (candidateSkills, jobRequiredSkills) => {
    if (!jobRequiredSkills || jobRequiredSkills.length === 0) return { score: 0, matched: [], missing: [] };
    if (!candidateSkills || candidateSkills.length === 0) return { score: 0, matched: [], missing: jobRequiredSkills };

    const candSkillsLower = candidateSkills.map(s => s.toLowerCase());
    const jobReqLower = jobRequiredSkills.map(s => s.toLowerCase());

    const matchedSkills = jobRequiredSkills.filter(req =>
        candSkillsLower.includes(req.toLowerCase())
    );

    const missingSkills = jobRequiredSkills.filter(req =>
        !candSkillsLower.includes(req.toLowerCase())
    );

    const matchedCount = matchedSkills.length;
    const totalRequired = jobRequiredSkills.length;

    const rawScore = (matchedCount / totalRequired) * 100;

    // Return the score bounded to 0-100 and rounded
    return {
        score: Math.round(Math.min(100, Math.max(0, rawScore))),
        matched: matchedSkills,
        missing: missingSkills
    };
};
