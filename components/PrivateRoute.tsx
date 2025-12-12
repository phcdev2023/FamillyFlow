import React from 'react';
import { useNavigate, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute: React.FC = () => {
    const { currentUser, loading } = useAuth();

    if (loading) {
        return <div className="flex h-screen w-full items-center justify-center bg-background-light dark:bg-background-dark"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div></div>;
    }

    return currentUser ? <Outlet /> : <Navigate to="/" />;
};

export default PrivateRoute;
