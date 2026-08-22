import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../constants/roles';

// Generic Protected Route wrapper
export const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, role, isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(role)) {
        // Redirect based on their actual role if they try to access something unauthorized
        if (role === 'CANDIDATE') return <Navigate to="/candidate/dashboard" replace />;
        if (role === 'RECRUITER') return <Navigate to="/recruiter/dashboard" replace />;
        return <Navigate to="/" replace />;
    }

    return children;
};
