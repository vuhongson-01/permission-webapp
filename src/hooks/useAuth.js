import { useState, useEffect } from 'react';

export const useAuth = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user is authenticated on app load
        const token = localStorage.getItem('token');
        if (token) {
            setIsAuthenticated(true);
            // You can also validate the token here if needed
        }
        setLoading(false);
    }, []);

    const login = (token, userData) => {
        localStorage.setItem('token', token);
        setIsAuthenticated(true);
        setUser(userData);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        setUser(null);
    };

    const getToken = () => {
        return localStorage.getItem('token');
    };

    return {
        isAuthenticated,
        user,
        loading,
        login,
        logout,
        getToken,
    };
};
