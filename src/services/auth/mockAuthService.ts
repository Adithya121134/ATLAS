import { IAuthService } from './authService';
import { SignInCredentials, SignUpCredentials, AuthResponse, AuthUser } from '../../types/auth';

const AUTH_STORAGE_KEY = 'talent_intel_auth_session_v1';

export class MockAuthService implements IAuthService {
  async signIn(credentials: SignInCredentials): Promise<AuthResponse> {
    // Realistic short validation latency
    await new Promise((resolve) => setTimeout(resolve, 500));

    const email = credentials.email.trim().toLowerCase();
    const password = credentials.password;

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return {
        success: false,
        error: 'Unable to sign in. Check your email and password.',
      };
    }

    if (!password || password.length < 6) {
      return {
        success: false,
        error: 'Unable to sign in. Check your email and password.',
      };
    }

    // Derive display name from email
    const emailUserPart = email.split('@')[0];
    const formattedName = emailUserPart
      .split(/[._-]/)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

    // Determine role (HR vs Employee)
    const role = credentials.role || (email.includes('hr') || email.includes('talent') || email.includes('workforce') || email.includes('gokul') ? 'hr' : 'employee');

    const user: AuthUser = {
      id: `usr_${Math.abs(this.hashCode(email)).toString(36)}`,
      email,
      name: formattedName || (role === 'hr' ? 'HR Talent Leader' : 'Employee'),
      role,
      tenant: email.split('@')[1] || 'workspace.internal',
      lastLoginAt: new Date().toISOString(),
    };

    const sessionPayload = {
      token: `auth_token_${Date.now()}_${user.id}`,
      user,
      expiresAt: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
    };

    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionPayload));
    } catch {
      // Storage quota or privacy mode handling
    }

    return {
      success: true,
      user,
      token: sessionPayload.token,
    };
  }

  async signUp(credentials: SignUpCredentials): Promise<AuthResponse> {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const email = credentials.email.trim().toLowerCase();
    const password = credentials.password;
    const providedName = credentials.name?.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return {
        success: false,
        error: 'Please enter a valid work email address.',
      };
    }

    if (!password || password.length < 6) {
      return {
        success: false,
        error: 'Password must be at least 6 characters.',
      };
    }

    const emailUserPart = email.split('@')[0];
    const derivedName = emailUserPart
      .split(/[._-]/)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

    const role = credentials.role || (email.includes('hr') || email.includes('talent') || email.includes('workforce') || email.includes('gokul') ? 'hr' : 'employee');

    const user: AuthUser = {
      id: `usr_${Math.abs(this.hashCode(email)).toString(36)}`,
      email,
      name: providedName || derivedName || (role === 'hr' ? 'HR Talent Leader' : 'Employee'),
      role,
      tenant: email.split('@')[1] || 'workspace.internal',
      lastLoginAt: new Date().toISOString(),
    };

    const sessionPayload = {
      token: `auth_token_${Date.now()}_${user.id}`,
      user,
      expiresAt: Date.now() + 1000 * 60 * 60 * 24 * 7,
    };

    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionPayload));
    } catch {
      // Storage handling
    }

    return {
      success: true,
      user,
      token: sessionPayload.token,
    };
  }

  async signOut(): Promise<void> {
    try {
      // ONLY clear the authentication session. Never wipe or touch employee talent profile data!
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  async getCurrentSession(): Promise<AuthUser | null> {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return null;

      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.user) return null;

      // Check expiry
      if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        return null;
      }

      return parsed.user;
    } catch {
      return null;
    }
  }

  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return hash;
  }
}
