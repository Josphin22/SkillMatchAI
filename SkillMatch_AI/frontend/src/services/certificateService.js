/**
 * Certificate Service for SkillMatch AI
 * Connects to Flask Backend /api/certificates endpoints
 */

import { apiClient } from './apiClient';
import { API_ENDPOINTS, API_BASE_URL } from '../config/api';

export const certificateService = {
    /**
     * Issue a verified talent certificate for candidate
     */
    issueCertificate: async (payload) => {
        try {
            return await apiClient.post(API_ENDPOINTS.CERTIFICATE_ISSUE, payload);
        } catch (error) {
            console.error("Failed to issue certificate:", error);
            throw error;
        }
    },

    /**
     * Fetch all issued certificates for a candidate
     */
    getCandidateCertificates: async (candidateId) => {
        try {
            const certs = await apiClient.get(API_ENDPOINTS.CANDIDATE_CERTIFICATES(candidateId));
            return Array.isArray(certs) ? certs : [];
        } catch (error) {
            console.error("Failed to fetch candidate certificates:", error);
            return [];
        }
    },

    /**
     * Publicly verify certificate validity and tamper-evident hash
     */
    verifyCertificate: async (certificateId) => {
        try {
            // Note: Verification is public, no token required
            const response = await fetch(API_ENDPOINTS.CERTIFICATE_VERIFY(certificateId));
            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.error || "Certificate verification failed or invalid ID");
            }
            return await response.json();
        } catch (error) {
            console.error("Certificate verification error:", error);
            throw error;
        }
    },

    /**
     * Get direct PDF download URL
     */
    getDownloadUrl: (certificateId) => {
        return API_ENDPOINTS.CERTIFICATE_DOWNLOAD(certificateId);
    }
};
