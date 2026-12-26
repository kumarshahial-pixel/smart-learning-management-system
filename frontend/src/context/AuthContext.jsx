import { createContext, useContext, useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('smartlms_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem('smartlms_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await axiosClient.get('/auth/me');
        setUser(data.user);
        localStorage.setItem('smartlms_user', JSON.stringify(data.user));
      } catch {
        localStorage.removeItem('smartlms_token');
        localStorage.removeItem('smartlms_user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    verifyToken();
  }, []);

  const login = async (email, password) => {
    const { data } = await axiosClient.post('/auth/login', { email, password });
    localStorage.setItem('smartlms_token', data.token);
    localStorage.setItem('smartlms_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password, learningGoal) => {
    const { data } = await axiosClient.post('/auth/register', {
      name,
      email,
      password,
      learningGoal,
    });
    localStorage.setItem('smartlms_token', data.token);
    localStorage.setItem('smartlms_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('smartlms_token');
    localStorage.removeItem('smartlms_user');
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('smartlms_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
