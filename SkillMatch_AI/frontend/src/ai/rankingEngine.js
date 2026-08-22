// src/ai/rankingEngine.js

/**
 * Ranks candidates based on the match score with experience and education multipliers.
 * 
 * Score Formula: 
 * finalScore = (skillScore * 0.6) + (experienceWeight * 0.25) + (educationWeight * 0.15)
 * 
 * @param {Array<object>} candidates 
 * @returns {Array<object>} sorted list of candidates
 */
export const rankCandidates = (candidates) => {
    return candidates.map(c => {
        let experienceWeight = 0;
        const expStr = c.experience.toLowerCase();

        if (expStr.includes("senior") || expStr.match(/\d+/) > 5) experienceWeight = 100;
        else if (expStr.includes("mid") || expStr.match(/\d+/) >= 2) experienceWeight = 70;
        else experienceWeight = 30; // entry level

        let educationWeight = 0;
        const eduStr = c.education.toLowerCase();

        if (eduStr.includes("phd") || eduStr.includes("master")) educationWeight = 100;
        else if (eduStr.includes("bachelor")) educationWeight = 85;
        else educationWeight = 40; // high school etc.

        const skillScore = c.matchScore || 0;

        const finalScore = (skillScore * 0.6) + (experienceWeight * 0.25) + (educationWeight * 0.15);

        return {
            ...c,
            rankingScore: Math.round(finalScore)
        };
    }).sort((a, b) => b.rankingScore - a.rankingScore); // Descending order
};
