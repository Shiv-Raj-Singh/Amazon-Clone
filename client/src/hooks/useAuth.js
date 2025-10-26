import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { loginUser, registerUser, logout, clearError, setToken } from '../store/slices/authSlice';
import api from '../config/api';

const useAuth = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, loading, error } = useSelector((state) => state.auth);

  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        dispatch(setToken({ user: parsedUser, token }));
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  }, [dispatch]);

  // Login function
  const loginUserHandler = async (credentials) => {
    try {
      const result = await dispatch(loginUser(credentials)).unwrap();
      return { success: true, user: result.user };
    } catch (error) {
      return { success: false, error: error || 'Login failed' };
    }
  };

  // Register function
  const registerUserHandler = async (userData) => {
    try {
      const result = await dispatch(registerUser(userData)).unwrap();
      return { success: true, user: result.user };
    } catch (error) {
      return { success: false, error: error || 'Registration failed' };
    }
  };

  // Logout function
  const logoutUser = () => {
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Update Redux state
    dispatch(logout());
  };

  // Get current user profile
  const getCurrentUser = async () => {
    try {
      const response = await api.get('/api/auth/me');
      const user = response.data;
      
      // Update localStorage
      localStorage.setItem('user', JSON.stringify(user));
      
      // Update Redux state
      dispatch(setToken({ user, token: localStorage.getItem('token') }));
      
      return { success: true, user };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to get user profile';
      return { success: false, error: message };
    }
  };

  // Update user profile
  const updateProfile = async (updateData) => {
    try {
      const response = await api.put('/api/auth/profile', updateData);
      const user = response.data;
      
      // Update localStorage
      localStorage.setItem('user', JSON.stringify(user));
      
      // Update Redux state
      dispatch(setToken({ user, token: localStorage.getItem('token') }));
      
      return { success: true, user };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update profile';
      return { success: false, error: message };
    }
  };

  // Change password
  const changePassword = async (passwordData) => {
    try {
      await api.put('/api/auth/change-password', passwordData);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to change password';
      return { success: false, error: message };
    }
  };

  // Clear error
  const clearAuthError = () => {
    dispatch(clearError());
  };

  // Check if user is admin
  const isAdmin = () => {
    return user?.role === 'admin';
  };

  // Check if user has specific role
  const hasRole = (role) => {
    return user?.role === role;
  };

  // Get user ID
  const getUserId = () => {
    return user?.id;
  };

  // Get user email
  const getUserEmail = () => {
    return user?.email;
  };

  // Get user name
  const getUserName = () => {
    return user?.name;
  };

  // Check if user is verified
  const isEmailVerified = () => {
    return user?.emailVerified || false;
  };

  return {
    // State
    user,
    isAuthenticated,
    loading,
    error,
    
    // Actions
    loginUser: loginUserHandler,
    registerUser: registerUserHandler,
    logoutUser,
    getCurrentUser,
    updateProfile,
    changePassword,
    clearAuthError,
    
    // Utilities
    isAdmin,
    hasRole,
    getUserId,
    getUserEmail,
    getUserName,
    isEmailVerified
  };
};

export default useAuth;