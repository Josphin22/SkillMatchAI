// src/ai/gapAnalyzer.js

/**
 * AI simulation for Skill Gap Analysis
 * Determines what skills the candidate requires based on job target
 * @param {Array<string>} candidateSkills
 * @param {Array<string>} targetJobSkills
 * @returns {Array<string>} missing skills
 */
export const analyzeSkillGap = (candidateSkills, targetJobSkills) => {
    if (!targetJobSkills || targetJobSkills.length === 0) return [];
    if (!candidateSkills || candidateSkills.length === 0) return targetJobSkills;

    const candSkillsLower = candidateSkills.map(s => s.toLowerCase());

    const missingSkills = targetJobSkills.filter(req =>
        !candSkillsLower.includes(req.toLowerCase())
    );

    return missingSkills;
};
