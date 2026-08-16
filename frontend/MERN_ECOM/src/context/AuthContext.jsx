import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = React.createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); 
  
  
  const login = async (email, password) => {
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', { email, password }); 
        const { token, user } = response.data;
        localStorage.setItem('token', token);
        setUser(user);
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
    };

    const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );

};