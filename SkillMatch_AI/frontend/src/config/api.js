/**
 * Centralized API Configuration for SkillMatch AI Frontend
 */

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const API_ENDPOINTS = {
    // Auth
    LOGIN: `${API_BASE_URL}/api/auth/login`,
    REGISTER: `${API_BASE_URL}/api/auth/register`,
    GOOGLE: `${API_BASE_URL}/api/auth/google`,
    ME: `${API_BASE_URL}/api/auth/me`,

    // Resume
    RESUME_UPLOAD: `${API_BASE_URL}/api/resume/upload`,

    // Candidate
    CANDIDATE_STATS: (id) => `${API_BASE_URL}/api/candidate/stats/${id}`,
    CANDIDATE_PROFILE_SCORE: (id) => `${API_BASE_URL}/api/candidate/profile-score${id ? `?candidate_id=${id}` : ''}`,
    CANDIDATE_REPORT: (id) => `${API_BASE_URL}/api/candidate/report/${id}`,
    CANDIDATE_APPLY: `${API_BASE_URL}/api/candidate/apply`,
    CANDIDATE_APPLICATIONS: (id) => `${API_BASE_URL}/api/candidate/applications/${id}`,

    // Jobs
    JOBS: `${API_BASE_URL}/api/jobs/`,
    JOB_CREATE: `${API_BASE_URL}/api/jobs/create`,
    RECRUITER_JOB_COUNT: (id) => `${API_BASE_URL}/api/jobs/recruiter/count?recruiter_id=${id}`,

    // Matching
    MATCH_CANDIDATE_JOB: `${API_BASE_URL}/api/match/candidate-job`,
    RECRUITER_JOB_CANDIDATES: (jobId) => `${API_BASE_URL}/api/match/recruiter/job-candidates/${jobId}`,
    RECRUITER_ALL_CANDIDATES: `${API_BASE_URL}/api/match/recruiter/all-candidates`,

    // Interviews
    INTERVIEW_QUESTIONS: (candidateId) => `${API_BASE_URL}/api/interview/questions/${candidateId}`,
    INTERVIEW_SUBMIT: `${API_BASE_URL}/api/interview/submit`,

    // Certificates
    CERTIFICATE_ISSUE: `${API_BASE_URL}/api/certificates/issue`,
    CANDIDATE_CERTIFICATES: (candidateId) => `${API_BASE_URL}/api/certificates/candidate/${candidateId}`,
    CERTIFICATE_VERIFY: (certId) => `${API_BASE_URL}/api/certificates/verify/${certId}`,
    CERTIFICATE_DOWNLOAD: (certId) => `${API_BASE_URL}/api/certificates/download/${certId}`,

    // Notifications
    NOTIFICATIONS: `${API_BASE_URL}/api/notifications/`,
    NOTIFICATION_READ: (id) => `${API_BASE_URL}/api/notifications/${id}/read`,
    NOTIFICATIONS_READ_ALL: `${API_BASE_URL}/api/notifications/read-all`,

    // Recruiter Application Workflow
    RECRUITER_APPLICATIONS: `${API_BASE_URL}/api/jobs/recruiter/applications`,
    APPLICATION_STATUS_UPDATE: (id) => `${API_BASE_URL}/api/jobs/applications/${id}/status`,
    RECRUITER_STATS: `${API_BASE_URL}/api/jobs/recruiter/stats`,
};