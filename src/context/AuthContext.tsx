import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthUser, AuthStatus, SignInCredentials, SignUpCredentials, UserRole } from '../types/auth';
import { authService } from '../services/auth';

interface AuthContextType {
  isAuthenticated: boolean;
  user: AuthUser | null;
  status: AuthStatus;
  error: string | null;
  activeWorkspace: 'employee' | 'hr';
  switchWorkspace: (ws: 'employee' | 'hr') => void;
  intendedDestination: string | null;
  setIntendedDestination: (path: string | null) => void;
  signIn: (credentials: SignInCredentials) => Promise<{ success: boolean; error?: string }>;
  signUp: (credentials: SignUpCredentials) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const INTENDED_DEST_KEY = 'talent_intel_intended_route';
const ACTIVE_WS_KEY = 'talent_intel_active_workspace';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [activeWorkspace, setActiveWorkspaceState] = useState<'employee' | 'hr'>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_WS_KEY);
      if (saved === 'hr' || saved === 'employee') return saved;
    } catch {
      // ignore
    }
    return 'employee';
  });

  const [intendedDestination, setIntendedDestinationState] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(INTENDED_DEST_KEY) || null;
    } catch {
      return null;
    }
  });

  const switchWorkspace = (ws: 'employee' | 'hr') => {
    setActiveWorkspaceState(ws);
    try {
      localStorage.setItem(ACTIVE_WS_KEY, ws);
    } catch {
      // ignore
    }
  };

  const setIntendedDestination = (path: string | null) => {
    setIntendedDestinationState(path);
    try {
      if (path) {
        sessionStorage.setItem(INTENDED_DEST_KEY, path);
      } else {
        sessionStorage.removeItem(INTENDED_DEST_KEY);
      }
    } catch {
      // Ignore
    }
  };

  // Check existing session on load
  useEffect(() => {
    let isMounted = true;

    async function checkSession() {
      try {
        const sessionUser = await authService.getCurrentSession();
        if (isMounted) {
          if (sessionUser) {
            setUser(sessionUser);
            setStatus('authenticated');
            if (sessionUser.role === 'hr') {
              setActiveWorkspaceState('hr');
            }
          } else {
            setUser(null);
            setStatus('unauthenticated');
          }
        }
      } catch {
        if (isMounted) {
          setUser(null);
          setStatus('unauthenticated');
        }
      }
    }

    checkSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const signIn = async (credentials: SignInCredentials): Promise<{ success: boolean; error?: string }> => {
    setStatus('loading');
    setError(null);

    try {
      const response = await authService.signIn(credentials);

      if (response.success && response.user) {
        setUser(response.user);
        setStatus('authenticated');
        const initialWs = response.user.role === 'hr' ? 'hr' : 'employee';
        setActiveWorkspaceState(initialWs);
        try {
          localStorage.setItem(ACTIVE_WS_KEY, initialWs);
        } catch {
          // ignore
        }
        setError(null);
        return { success: true };
      } else {
        const errorMessage = response.error || 'Unable to sign in. Please check your credentials and try again.';
        setError(errorMessage);
        setStatus('unauthenticated');
        return { success: false, error: errorMessage };
      }
    } catch {
      const errorMessage = 'Unable to sign in. Please check your network connection and try again.';
      setError(errorMessage);
      setStatus('unauthenticated');
      return { success: false, error: errorMessage };
    }
  };

  const signUp = async (credentials: SignUpCredentials): Promise<{ success: boolean; error?: string }> => {
    setStatus('loading');
    setError(null);

    try {
      const response = await authService.signUp(credentials);

      if (response.success && response.user) {
        setUser(response.user);
        setStatus('authenticated');
        const initialWs = response.user.role === 'hr' ? 'hr' : 'employee';
        setActiveWorkspaceState(initialWs);
        try {
          localStorage.setItem(ACTIVE_WS_KEY, initialWs);
        } catch {
          // ignore
        }
        setError(null);
        return { success: true };
      } else {
        const errorMessage = response.error || 'Unable to create account. Please try again.';
        setError(errorMessage);
        setStatus('unauthenticated');
        return { success: false, error: errorMessage };
      }
    } catch {
      const errorMessage = 'Unable to create account. Please check your network connection and try again.';
      setError(errorMessage);
      setStatus('unauthenticated');
      return { success: false, error: errorMessage };
    }
  };

  const signOut = async (): Promise<void> => {
    setStatus('loading');
    try {
      await authService.signOut();
    } finally {
      setUser(null);
      setStatus('unauthenticated');
      setError(null);
      setIntendedDestination(null);
    }
  };

  const clearError = () => {
    setError(null);
  };

  const isAuthenticated = status === 'authenticated' && user !== null;

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        status,
        error,
        activeWorkspace,
        switchWorkspace,
        intendedDestination,
        setIntendedDestination,
        signIn,
        signUp,
        signOut,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
