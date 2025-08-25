import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { Member, LoginRequest } from '../types';
import { authAPI, memberAPI } from '../services/api';

interface AuthContextType {
  user: Member | null;
  login: (credentials: LoginRequest) => Promise<boolean>;
  logout: () => void;
  updateUser: (userData: Member) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<Member | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    // URL에서 Google 로그인 결과 확인
    const urlParams = new URLSearchParams(window.location.search);
    const loginResult = urlParams.get('login');
    const userId = urlParams.get('userId');
    
    if (loginResult === 'success' && userId) {
      // Google 로그인 성공 시 사용자 정보 가져오기
      memberAPI.getMemberById(parseInt(userId))
        .then(response => {
          const userData = response.data;
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
          // URL에서 쿼리 파라미터 제거
          window.history.replaceState({}, '', window.location.pathname);
          setIsLoading(false);
        })
        .catch(error => {
          console.error('Failed to get user data:', error);
          setIsLoading(false);
        });
    } else if (loginResult === 'error') {
      console.error('Google login failed');
      // URL에서 쿼리 파라미터 제거
      window.history.replaceState({}, '', window.location.pathname);
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (credentials: LoginRequest): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await authAPI.login(credentials);
      
      if (response.data.success) {
        const userData = response.data.member;
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      localStorage.removeItem('user');
    }
  };

  const updateUser = (userData: Member) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};