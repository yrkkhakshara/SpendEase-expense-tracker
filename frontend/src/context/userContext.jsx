import React, { createContext, useState, useEffect } from 'react';
import axiosInstance from '../utils/axiosInstance';
import { API_URL } from '../utils/apiPath';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Auto-login from token on app load
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      // Try to fetch user info with the token
      fetchUserInfo();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUserInfo = async () => {
    try {
      const response = await axiosInstance.get(API_URL.AUTH.GET_USER_INFO);
      if (response.data) {
        setUser(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch user info:', error);
      // If token is invalid, clear it
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const updateUser = (userData) => {
    console.log('Updating user context:', userData);
    setUser(userData);
  };

  const clearUser = () => {
    setUser(null);
    localStorage.removeItem('token');
  };

  return (
    <UserContext.Provider value={{ user, updateUser, clearUser, loading }}>
      {children}
    </UserContext.Provider>
  );
};
