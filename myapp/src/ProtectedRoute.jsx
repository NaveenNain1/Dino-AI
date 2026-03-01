import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ isLoggedIn, isLoginLoading, children }) => {
    const location = useLocation();

    if (isLoginLoading) {
        // simple placeholder while auth state is being checked
        return <div>Checking authentication...</div>;
    }

    if (!isLoggedIn) {
        // redirect to login and preserve attempted location
        return <Navigate to="/" state={{ from: location }} replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;