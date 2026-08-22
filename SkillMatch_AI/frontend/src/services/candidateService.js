/**
 * Candidate Service for SkillMatch AI
 * Connects to Flask Backend /api/candidate endpoints
 */

import { apiClient } from './apiClient';
import { API_ENDPOINTS } from '../config/api';

export const candidateService = {
    /**
     * Fetch application statistics for candidate dashboard
     */
    getStats: async (candidateId) => {
        try {
            return await apiClient.get(API_ENDPOINTS.CANDIDATE_STATS(candidateId));
        } catch (error) {
            console.error("Failed to fetch candidate stats:", error);
            return { total_applications: 0, shortlisted: 0, pending: 0, rejected: 0 };
        }
    },

    /**
     * Fetch latest candidate evaluation scores (resume, interview, overall)
     */
    getProfileScores: async (candidateId) => {
        try {
            return await apiClient.get(API_ENDPOINTS.CANDIDATE_PROFILE_SCORE(candidateId));
        } catch (error) {
            console.error("Failed to fetch profile scores:", error);
            return { resume_score: 0, interview_score: 0, overall_score: 0 };
        }
    },

    /**
     * Fetch comprehensive candidate evaluation report (skills, education, strengths, improvements)
     */
    getReport: async (candidateId) => {
        try {
            return await apiClient.get(API_ENDPOINTS.CANDIDATE_REPORT(candidateId));
        } catch (error) {
            console.error("Failed to fetch candidate report:", error);
            throw error;
        }
    },

    /**
     * Fetch all submitted applications for candidate
     */
    getApplications: async (candidateId) => {
        try {
            return await apiClient.get(API_ENDPOINTS.CANDIDATE_APPLICATIONS(candidateId));
        } catch (error) {
            console.error("Failed to fetch candidate applications:", error);
            return [];
        }
    }
};
