import { create } from 'zustand';

export const useResumeStore = create((set) => ({
    currentResume: null,
    parsedData: null,
    resumeUploaded: false,
    resumeScore: 0,
    atsScore: 0,
    categoryScores: {
        formatting: 0,
        structure: 0,
        skills: 0,
        experience: 0,
        education: 0,
        completeness: 0,
        readability: 0
    },
    structuredData: null,
    detectedSections: [],
    matchedSkills: [],
    missingSkills: [],
    problems: [],
    strengths: [],
    improvements: [],
    feedback: null,
    certificateData: null,

    setResume: (file) => set({ currentResume: file }),
    setResumeData: (data) => {
        const score = data.ats_score ?? data.resume_score ?? data.score ?? 0;
        const categoryScores = data.category_scores || data.score_breakdown || {
            formatting: 80,
            structure: 80,
            skills: 80,
            experience: 80,
            education: 80,
            completeness: 80,
            readability: 80
        };

        set({
            resumeUploaded: true,
            parsedData: data,
            resumeScore: score,
            atsScore: score,
            categoryScores: categoryScores,
            structuredData: data.structured_data || null,
            detectedSections: data.detected_sections || [],
            matchedSkills: data.matched_skills || data.skills || [],
            missingSkills: data.missing_skills || data.missing || [],
            problems: data.problems || [],
            strengths: data.strengths || [],
            improvements: data.improvements || data.suggestions || [],
            feedback: data.feedback || (Array.isArray(data.improvements) ? data.improvements.join('. ') : null),
            certificateData: data.certificate || null
        });
    },
    clearResume: () => set({
        currentResume: null,
        parsedData: null,
        resumeUploaded: false,
        resumeScore: 0,
        atsScore: 0,
        categoryScores: {
            formatting: 0,
            structure: 0,
            skills: 0,
            experience: 0,
            education: 0,
            completeness: 0,
            readability: 0
        },
        structuredData: null,
        detectedSections: [],
        matchedSkills: [],
        missingSkills: [],
        problems: [],
        strengths: [],
        improvements: [],
        feedback: null,
        certificateData: null
    })
}));
