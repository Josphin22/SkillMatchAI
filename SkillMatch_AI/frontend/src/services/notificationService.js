/**
 * Notification Service for SkillMatch AI
 * Connects to Flask Backend /api/notifications endpoints
 */

import { apiClient } from './apiClient';
import { API_ENDPOINTS } from '../config/api';

export const notificationService = {
    /**
     * Fetch user notifications
     */
    getNotifications: async () => {
        try {
            return await apiClient.get(API_ENDPOINTS.NOTIFICATIONS);
        } catch (error) {
            console.error("Failed to fetch notifications:", error);
            return [];
        }
    },

    /**
     * Mark single notification as read
     */
    markAsRead: async (id) => {
        try {
            return await apiClient.patch(API_ENDPOINTS.NOTIFICATION_READ(id));
        } catch (error) {
            console.error(`Failed to mark notification ${id} as read:`, error);
            throw error;
        }
    },

    /**
     * Mark all notifications as read
     */
    markAllAsRead: async () => {
        try {
            return await apiClient.patch(API_ENDPOINTS.NOTIFICATIONS_READ_ALL);
        } catch (error) {
            console.error("Failed to mark all notifications as read:", error);
            throw error;
        }
    }
};
