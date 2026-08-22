import { auth, db } from '../config/firebase';
import {
    signOut,
    onAuthStateChanged,
    sendSignInLinkToEmail,
    isSignInWithEmailLink,
    signInWithEmailLink,
    GoogleAuthProvider,
    signInWithPopup,
    sendPasswordResetEmail
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useAuthStore } from '../store/authStore';
import { apiClient, getAuthToken, getAuthHeaders } from './apiClient';
import { API_ENDPOINTS } from '../config/api';

const googleProvider = new GoogleAuthProvider();

export { getAuthToken, getAuthHeaders };

export const authService = {
    signInWithGoogle: async (role = 'CANDIDATE') => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;
            const token = await user.getIdToken();

            const data = await apiClient.post(API_ENDPOINTS.GOOGLE, {
                token,
                role: (role || 'candidate').toLowerCase()
            });

            if (data.token) {
                localStorage.setItem('skillmatch_jwt_token', data.token);
            }

            const userData = {
                uid: data.user.user_id,
                id: data.user.user_id,
                name: data.user.name,
                email: data.user.email,
                role: data.user.role,
                photoURL: user.photoURL,
                token: data.token
            };

            useAuthStore.getState().login(userData, userData.role);
            return { success: true, user: userData };
        } catch (error) {
            console.error("Google login failed:", error);
            if (error.code === 'auth/popup-blocked' || error.message?.includes('Cross-Origin-Opener-Policy')) {
                throw new Error("Login popup was blocked. Please allow popups for this site.");
            }
            throw new Error(error.message || "Google Sign-In failed.");
        }
    },

    // 1. Passwordless: Send Link
    sendMagicLink: async (email, pendingData = null) => {
        const actionCodeSettings = {
            url: `${window.location.origin}/`,
            handleCodeInApp: true,
        };

        try {
            await sendSignInLinkToEmail(auth, email, actionCodeSettings);

            window.localStorage.setItem('emailForSignIn', email);
            if (pendingData) {
                window.localStorage.setItem('pendingRegistrationData', JSON.stringify(pendingData));
            }
            return { success: true };
        } catch (error) {
            console.error("Magic link failed:", error);
            throw new Error(error.message || "Failed to send login email.");
        }
    },

    // 2. Passwordless: Complete Sign-in
    completeMagicLinkSignIn: async () => {
        if (!isSignInWithEmailLink(auth, window.location.href)) return null;

        let email = window.localStorage.getItem('emailForSignIn');
        if (!email) {
            email = window.prompt('Please provide your email for confirmation');
        }

        try {
            const result = await signInWithEmailLink(auth, email, window.location.href);
            const user = result.user;

            const pendingDataStr = window.localStorage.getItem('pendingRegistrationData');
            let userData;

            if (pendingDataStr) {
                const pendingData = JSON.parse(pendingDataStr);
                userData = {
                    uid: user.uid,
                    name: pendingData.name || 'Anonymous',
                    email: user.email,
                    role: pendingData.role || 'CANDIDATE',
                    createdAt: new Date().toISOString()
                };
                await setDoc(doc(db, "users", user.uid), userData);

                const profileCollection = userData.role === 'RECRUITER' ? "recruiter_profiles" : "candidate_profiles";
                const profileData = {
                    ...pendingData,
                    user_id: user.uid,
                    email: user.email,
                    updatedAt: new Date().toISOString()
                };
                await setDoc(doc(db, profileCollection, user.uid), profileData);

                window.localStorage.removeItem('pendingRegistrationData');
            } else {
                const userDoc = await getDoc(doc(db, "users", user.uid));
                if (userDoc.exists()) {
                    userData = userDoc.data();
                } else {
                    userData = { uid: user.uid, email: user.email, role: 'CANDIDATE' };
                }
            }

            window.localStorage.removeItem('emailForSignIn');
            const role = userData.role || 'CANDIDATE';
            useAuthStore.getState().login({ ...userData, id: user.uid }, role);

            return { success: true, user: userData };
        } catch (error) {
            console.error("Sign-in with link failed:", error);
            throw new Error("Invalid or expired sign-in link.");
        }
    },

    loginUser: async (email, password, loginRole) => {
        try {
            const data = await apiClient.post(API_ENDPOINTS.LOGIN, {
                email,
                password,
                role: (loginRole || 'CANDIDATE').toLowerCase()
            });

            if (data.token) {
                localStorage.setItem('skillmatch_jwt_token', data.token);
            }

            const userData = {
                uid: data.user.user_id,
                id: data.user.user_id,
                email: data.user.email,
                name: data.user.name,
                role: data.user.role,
                token: data.token
            };

            useAuthStore.getState().login(userData, userData.role);
            return { success: true, user: userData };
        } catch (error) {
            console.error("Login Error:", error);
            return { success: false, error: error.message };
        }
    },

    registerUser: async (userData) => {
        try {
            const { email, password, role, name, confirmPassword, ...otherData } = userData;

            const data = await apiClient.post(API_ENDPOINTS.REGISTER, {
                email,
                password,
                role: (role || 'candidate').toLowerCase(),
                name: name || email.split('@')[0],
                ...otherData
            });

            if (data.token) {
                localStorage.setItem('skillmatch_jwt_token', data.token);
            }

            const profileData = {
                ...userData,
                uid: data.user_id,
                id: data.user_id,
                role: data.role || role,
                token: data.token,
                createdAt: new Date().toISOString()
            };
            delete profileData.password;
            if (profileData.confirmPassword) delete profileData.confirmPassword;

            useAuthStore.getState().login({ ...profileData }, profileData.role);
            return { success: true, user: profileData };
        } catch (error) {
            console.error("Registration failed:", error);
            throw new Error(error.message);
        }
    },

    getCurrentUser: async () => {
        try {
            const data = await apiClient.get(API_ENDPOINTS.ME);
            return data.user;
        } catch (error) {
            console.error("Get current user failed:", error);
            throw error;
        }
    },

    logoutUser: async () => {
        try {
            await signOut(auth);
        } catch (e) {
            // Ignore Firebase offline error
        }
        localStorage.removeItem('skillmatch_jwt_token');
        window.sessionStorage.removeItem('mock_auth_active');
        window.sessionStorage.removeItem('mock_user_email');
        useAuthStore.getState().logout();
    },

    initAuthListener: () => {
        onAuthStateChanged(auth, async (user) => {
            const isMockActive = window.sessionStorage.getItem('mock_auth_active') === 'true';

            if (user) {
                const userDoc = await getDoc(doc(db, "users", user.uid));
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    useAuthStore.getState().login({ ...userData, id: user.uid }, userData.role);
                }
            } else if (!isMockActive && !localStorage.getItem('skillmatch_jwt_token')) {
                useAuthStore.getState().logout();
            }
        });
    },

    resetPassword: async (email) => {
        try {
            await sendPasswordResetEmail(auth, email);
            return { success: true };
        } catch (error) {
            console.error("Password reset failed:", error);
            throw new Error(error.message || "Failed to send password reset email.");
        }
    }
};
