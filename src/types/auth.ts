export type UserRole = 'employee' | 'hr' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  tenant?: string;
  avatar?: string;
  lastLoginAt?: string;
}

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

export interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  status: AuthStatus;
  error: string | null;
  activeWorkspace: 'employee' | 'hr';
}

export interface SignInCredentials {
  email: string;
  password: string;
  role?: UserRole;
  rememberMe?: boolean;
}

export interface SignUpCredentials {
  name?: string;
  email: string;
  password: string;
  role?: UserRole;
  department?: string;
  currentRole?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: AuthUser;
  error?: string;
  token?: string;
}
