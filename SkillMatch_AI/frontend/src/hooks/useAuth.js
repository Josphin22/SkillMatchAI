import { useAuthStore } from '../store/authStore';
import { authService } from '../services/authService';

export const useAuth = () => {
    const { user, role, isAuthenticated, login, logout } = useAuthStore();

    const handleLogin = async (email, password, loginRole) => {
        try {
            return await authService.loginUser(email, password, loginRole);
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const handleLogout = async () => {
        await authService.logoutUser();
    };

    const handleGoogleSignIn = async (userRole) => {
        try {
            return await authService.signInWithGoogle(userRole);
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    return {
        user,
        role,
        isAuthenticated,
        login: handleLogin,
        loginWithGoogle: handleGoogleSignIn,
        logout: handleLogout
    };
};
