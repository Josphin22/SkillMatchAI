/**
 * Resume Service for SkillMatch AI
 * Connects directly to Flask Backend endpoints:
 * POST /api/resume/upload
 * GET /api/resume/analysis/:candidateId
 * POST /api/resume/analyze-text
 */

import { apiClient } from './apiClient';
import { API_ENDPOINTS } from '../config/api';
import { useResumeStore } from '../store/resumeStore';

export const resumeService = {
    /**
     * Upload and analyze a resume via Flask NLP backend.
     * @param {File} file - Resume file (PDF, DOCX)
     * @param {string|number} candidateId - Authenticated candidate user ID
     * @param {string|Array} targetSkills - Target job skills (string or array)
     * @param {string|number} jobId - Optional job ID to match against
     */
    uploadResume: async (file, candidateId, targetSkills = '', jobId = null) => {
        try {
            if (!file) throw new Error("A resume file is required");

            const formData = new FormData();
            formData.append('resume_file', file);
            if (candidateId) {
                formData.append('candidate_id', candidateId);
            }
            const skillsStr = Array.isArray(targetSkills) ? targetSkills.join(',') : targetSkills;
            if (skillsStr) {
                formData.append('target_skills', skillsStr);
            }
            if (jobId) {
                formData.append('job_id', jobId);
            }

            const data = await apiClient.upload(API_ENDPOINTS.RESUME_UPLOAD, formData);

            // Update Zustand Resume Store with real backend NLP analysis
            useResumeStore.getState().setResume(file);
            useResumeStore.getState().setResumeData(data);

            return data;
        } catch (error) {
            console.error("Resume upload & analysis failed:", error);
            throw error;
        }
    },

    /**
     * Retrieve latest stored ATS resume analysis for a candidate.
     */
    getResumeAnalysis: async (candidateId) => {
        try {
            const data = await apiClient.get(`/api/resume/analysis/${candidateId}`);
            if (data) {
                useResumeStore.getState().setResumeData(data);
            }
            return data;
        } catch (error) {
            console.error("Failed to fetch resume analysis:", error);
            throw error;
        }
    },

    /**
     * Live ATS simulation endpoint for text preview.
     */
    simulateResumeAnalysis: async (text, targetSkills = '') => {
        try {
            const payload = {
                text,
                target_skills: Array.isArray(targetSkills) ? targetSkills.join(',') : targetSkills
            };
            const data = await apiClient.post('/api/resume/analyze-text', payload);
            return data;
        } catch (error) {
            console.error("Simulation failed:", error);
            throw error;
        }
    }
};
