/**
 * Centralized API Client for SkillMatch AI
 * Handles HTTP requests, JWT header attachment, multipart uploads, and standardized error handling.
 */

import { API_BASE_URL } from '../config/api';
import { useAuthStore } from '../store/authStore';

export const getAuthToken = () => {
    return localStorage.getItem('skillmatch_jwt_token') || '';
};

export const getAuthHeaders = (extraHeaders = {}) => {
    const token = getAuthToken();
    const headers = { ...extraHeaders };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
};

class ApiError extends Error {
    constructor(message, status, data) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.data = data;
    }
}

const handleResponse = async (response) => {
    if (response.status === 401) {
        // Clear token & auth state on 401 Unauthorized
        localStorage.removeItem('skillmatch_jwt_token');
        useAuthStore.getState().logout();
    }

    let data;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
        data = await response.json();
    } else {
        data = await response.text();
    }

    if (!response.ok) {
        const errorMessage = (data && typeof data === 'object' && (data.error || data.message)) 
            || (typeof data === 'string' && data) 
            || `Request failed with status ${response.status}`;
        throw new ApiError(errorMessage, response.status, data);
    }

    return data;
};

export const apiClient = {
    get: async (url, customHeaders = {}) => {
        const headers = getAuthHeaders({
            'Content-Type': 'application/json',
            ...customHeaders
        });
        const response = await fetch(url, { method: 'GET', headers });
        return handleResponse(response);
    },

    post: async (url, body = {}, customHeaders = {}) => {
        const headers = getAuthHeaders({
            'Content-Type': 'application/json',
            ...customHeaders
        });
        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(body)
        });
        return handleResponse(response);
    },

    put: async (url, body = {}, customHeaders = {}) => {
        const headers = getAuthHeaders({
            'Content-Type': 'application/json',
            ...customHeaders
        });
        const response = await fetch(url, {
            method: 'PUT',
            headers,
            body: JSON.stringify(body)
        });
        return handleResponse(response);
    },

    delete: async (url, customHeaders = {}) => {
        const headers = getAuthHeaders({
            'Content-Type': 'application/json',
            ...customHeaders
        });
        const response = await fetch(url, { method: 'DELETE', headers });
        return handleResponse(response);
    },

    upload: async (url, formData, customHeaders = {}) => {
        // Note: Do not set Content-Type header manually for FormData so the browser can calculate boundary
        const headers = getAuthHeaders({ ...customHeaders });
        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: formData
        });
        return handleResponse(response);
    }
};
