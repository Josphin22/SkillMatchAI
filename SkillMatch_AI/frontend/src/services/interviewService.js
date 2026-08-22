/**
 * Interview Service for SkillMatch AI
 * Connects to Flask Backend /api/interview endpoints
 */

import { apiClient } from './apiClient';
import { API_ENDPOINTS } from '../config/api';

export const interviewService = {
    /**
     * Fetch mock interview questions generated for candidate
     */
    getQuestions: async (candidateId) => {
        try {
            const data = await apiClient.get(API_ENDPOINTS.INTERVIEW_QUESTIONS(candidateId));
            return data.questions || [];
        } catch (error) {
            console.error("Failed to fetch interview questions:", error);
            throw error;
        }
    },

    /**
     * Submit interview responses and obtain scoring
     */
    submitInterview: async (payload) => {
        try {
            const data = await apiClient.post(API_ENDPOINTS.INTERVIEW_SUBMIT, payload);
            return data;
        } catch (error) {
            console.error("Failed to submit interview:", error);
            throw error;
        }
    }
};
