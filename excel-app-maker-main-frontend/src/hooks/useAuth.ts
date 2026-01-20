import { useState, useCallback, useEffect } from 'react';

export type UserRole = 'admin' | 'user' | 'auditor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  canUpload: boolean;
  canEdit: boolean;
  canApprove: boolean;
  canViewHistory: boolean;
  canDownload: boolean;
  canManageTeam: boolean;
}

// Role permissions matrix
const PERMISSIONS: Record<UserRole, {
  canUpload: boolean;
  canEdit: boolean;
  canApprove: boolean;
  canViewHistory: boolean;
  canDownload: boolean;
  canManageTeam: boolean;
}> = {
  admin: {
    canUpload: true,
    canEdit: true,
    canApprove: true,
    canViewHistory: true,
    canDownload: true,
    canManageTeam: true,
  },
  user: {
    canUpload: false,
    canEdit: false,
    canApprove: false,
    canViewHistory: false,
    canDownload: true,
    canManageTeam: false,
  },
  auditor: {
    canUpload: false,
    canEdit: false,
    canApprove: false,
    canViewHistory: true,
    canDownload: true,
    canManageTeam: false,
  },
};

const AUTH_TOKEN_KEY = 'sheetsmart_token';
const AUTH_USER_KEY = 'sheetsmart_user';
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface LoginResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string;
}

export function useAuth(): AuthStore {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth - restore user from session storage if exists
  useEffect(() => {
    try {
      const storedUser = sessionStorage.getItem(AUTH_USER_KEY);
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      console.error('Failed to restore auth:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data: LoginResponse = await response.json();

      if (data.success && data.user && data.token) {
        // Store token and user in session storage
        sessionStorage.setItem(AUTH_TOKEN_KEY, data.token);
        sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.user));
        
        setUser(data.user);
        setIsLoading(false);
        return true;
      } else {
        setIsLoading(false);
        return false;
      }
    } catch (error) {
      console.error('Login failed:', error);
      setIsLoading(false);
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      const token = sessionStorage.getItem(AUTH_TOKEN_KEY);
      if (token) {
        await fetch(`${API_BASE_URL}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });
      }
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      // Clear session storage regardless of API call result
      sessionStorage.removeItem(AUTH_TOKEN_KEY);
      sessionStorage.removeItem(AUTH_USER_KEY);
      setUser(null);
    }
  }, []);

  const permissions = user ? PERMISSIONS[user.role] : {
    canUpload: false,
    canEdit: false,
    canApprove: false,
    canViewHistory: false,
    canDownload: false,
    canManageTeam: false,
  };

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    ...permissions,
  };
}
