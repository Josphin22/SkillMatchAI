export const calculateSkillScore = (parsedSkills, requiredJobSkills) => {
    if (!requiredJobSkills || requiredJobSkills.length === 0) return 0;

    const matchedSkills = parsedSkills.filter(skill =>
        requiredJobSkills.some(reqSkill => reqSkill.toLowerCase() === skill.toLowerCase())
    );

    return Math.round((matchedSkills.length / requiredJobSkills.length) * 100);
};

export const generateResumeFeedback = (parsedData, jobRequirements) => {
    const feedback = {
        missingSkills: [],
        suggestions: []
    };

    if (jobRequirements) {
        feedback.missingSkills = jobRequirements.filter(reqSkill =>
            !parsedData.skills.some(skill => skill.toLowerCase() === reqSkill.toLowerCase())
        );
    }

    if (!parsedData.education) {
        feedback.suggestions.push("Add clear education details.");
    }

    if (parsedData.skills.length < 3) {
        feedback.suggestions.push("List more specific technical skills.");
    }

    return feedback;
};
