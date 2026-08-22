/**
 * Job & Matching Service for SkillMatch AI
 * Connects directly to Flask Backend /api/jobs and /api/match
 */

import { apiClient } from './apiClient';
import { API_ENDPOINTS } from '../config/api';
import { useJobStore } from '../store/jobStore';

export const jobService = {
    /**
     * Fetch all active jobs from backend MySQL database
     */
    getJobs: async () => {
        try {
            const jobs = await apiClient.get(API_ENDPOINTS.JOBS);
            
            // Normalize backend fields for frontend store
            const normalizedJobs = (jobs || []).map(job => ({
                id: job.job_id,
                job_id: job.job_id,
                title: job.title || job.job_title,
                job_title: job.title || job.job_title,
                company: job.company || `Company #${job.recruiter_id}`,
                recruiter_id: job.recruiter_id,
                location: job.location || 'Remote / Hybrid',
                salary: job.salary || 'Competitive Package',
                experience: `${job.experience_required || 0}+ years`,
                experience_required: job.experience_required || 0,
                requiredSkills: typeof job.skills === 'string' 
                    ? job.skills.split(',').map(s => s.trim()).filter(Boolean)
                    : (Array.isArray(job.skills) ? job.skills : []),
                description: job.description || '',
                status: job.status || 'Active',
                created_at: job.created_at
            }));

            useJobStore.getState().setJobs(normalizedJobs);
            useJobStore.getState().setRecommendedJobs(normalizedJobs);
            return normalizedJobs;
        } catch (error) {
            console.error("Failed to fetch jobs from backend:", error);
            throw error;
        }
    },

    /**
     * Post a new job (Recruiter)
     */
    postJob: async (jobData) => {
        try {
            const skillsStr = Array.isArray(jobData.requiredSkills) 
                ? jobData.requiredSkills.join(',') 
                : (jobData.required_skills || '');
                
            let expYears = 0;
            if (typeof jobData.experience === 'string') {
                const match = jobData.experience.match(/\d+/);
                expYears = match ? parseInt(match[0], 10) : 0;
            } else if (typeof jobData.experience_required === 'number') {
                expYears = jobData.experience_required;
            }

            const payload = {
                recruiter_id: jobData.recruiter_id,
                job_title: jobData.title || jobData.job_title,
                required_skills: skillsStr,
                experience_required: expYears,
                description: jobData.description || ''
            };

            const data = await apiClient.post(API_ENDPOINTS.JOB_CREATE, payload);
            
            // Refresh local store
            await jobService.getJobs();
            return data;
        } catch (error) {
            console.error("Failed to post job:", error);
            throw error;
        }
    },

    /**
     * Get total job count posted by recruiter
     */
    getRecruiterJobCount: async (recruiterId) => {
        try {
            const data = await apiClient.get(API_ENDPOINTS.RECRUITER_JOB_COUNT(recruiterId));
            return data.count || 0;
        } catch (error) {
            console.error("Failed to fetch recruiter job count:", error);
            return 0;
        }
    },

    /**
     * Apply for a job (Candidate)
     */
    applyForJob: async (jobId, candidateId) => {
        try {
            const data = await apiClient.post(API_ENDPOINTS.CANDIDATE_APPLY, {
                job_id: jobId,
                candidate_id: candidateId
            });

            // Update application store
            const currentApps = useJobStore.getState().applications || [];
            const newApp = {
                jobId,
                job_id: jobId,
                candidateId,
                status: 'Applied',
                appliedAt: new Date().toISOString()
            };
            useJobStore.getState().setApplications([newApp, ...currentApps]);
            return data;
        } catch (error) {
            console.error("Failed to apply for job:", error);
            throw error;
        }
    },

    /**
     * Run AI Match between candidate profile and a specific job
     */
    matchCandidateToJob: async (candidateId, jobId) => {
        try {
            const data = await apiClient.post(API_ENDPOINTS.MATCH_CANDIDATE_JOB, {
                candidate_id: candidateId,
                job_id: jobId
            });
            return data;
        } catch (error) {
            console.error("Candidate-Job match calculation failed:", error);
            throw error;
        }
    },

    /**
     * Fetch ranked candidates for a specific recruiter job
     */
    getJobCandidates: async (jobId) => {
        try {
            const candidates = await apiClient.get(API_ENDPOINTS.RECRUITER_JOB_CANDIDATES(jobId));
            return candidates || [];
        } catch (error) {
            console.error(`Failed to fetch candidates for job ${jobId}:`, error);
            throw error;
        }
    },

    /**
     * Fetch all candidates across all postings
     */
    getAllCandidates: async () => {
        try {
            const candidates = await apiClient.get(API_ENDPOINTS.RECRUITER_ALL_CANDIDATES);
            return candidates || [];
        } catch (error) {
            console.error("Failed to fetch all recruiter candidates:", error);
            return [];
        }
    }
};

