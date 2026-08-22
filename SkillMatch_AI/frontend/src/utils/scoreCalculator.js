/**
 * Simulates AI scoring for a resume based on extracted data
 */
export const calculateResumeScores = (parsedData) => {
    // Skills (40%)
    const skillCount = parsedData.skills?.length || 0;
    const skillScore = Math.min(skillCount * 10, 40);

    // Experience (30%)
    let expScore = 15; // default base
    if (parsedData.experience?.toLowerCase().includes('senior') || parsedData.experience?.toLowerCase().includes('lead')) {
        expScore = 30;
    } else if (parsedData.experience?.toLowerCase().includes('years') && parseInt(parsedData.experience) > 3) {
        expScore = 25;
    }

    // Education (20%)
    let eduScore = 10;
    if (parsedData.education?.toLowerCase().includes('master') || parsedData.education?.toLowerCase().includes('phd')) {
        eduScore = 20;
    } else if (parsedData.education?.toLowerCase().includes('bachelor')) {
        eduScore = 15;
    }

    // Projects (10%)
    const projectScore = parsedData.projects ? Math.min(parsedData.projects.length * 5, 10) : 5;

    const resumeScore = skillScore + expScore + eduScore + projectScore;

    // AI Match Score (Simulated comparison with a generic "Top Talent" profile)
    // In a real app, this would compare against a specific Job ID
    const aiMatchScore = Math.min(resumeScore + Math.floor(Math.random() * 15), 100);

    return {
        resumeScore: Math.max(resumeScore, 40), // minimum 40
        aiMatchScore: Math.max(aiMatchScore, 45)
    };
};
