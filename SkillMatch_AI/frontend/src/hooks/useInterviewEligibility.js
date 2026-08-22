import { useResumeStore } from '../store/resumeStore';
import { AI_CONFIG } from '../constants/aiConfig';

export const useInterviewEligibility = () => {
    const resumeScore = useResumeStore((s) => s.resumeScore);
    const eligible = resumeScore >= AI_CONFIG.INTERVIEW_THRESHOLD;

    return {
        eligible,
        resumeScore,
        requiredScore: AI_CONFIG.INTERVIEW_THRESHOLD
    };
};
