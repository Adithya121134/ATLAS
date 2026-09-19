import { IAuthService } from './authService';
import { SignInCredentials, SignUpCredentials, AuthResponse, AuthUser } from '../../types/auth';

/**
 * RealAuthService: Production identity adapter.
 * Connects to enterprise identity federation or corporate auth backend.
 * Currently a stub awaiting enterprise infrastructure configuration.
 */
export class RealAuthService implements IAuthService {
  private apiEndpoint = '/api/auth';

  async signIn(credentials: SignInCredentials): Promise<AuthResponse> {
    try {
      const response = await fetch(`${this.apiEndpoint}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        return {
          success: false,
          error: 'Unable to sign in. Check your email and password.',
        };
      }

      const data = await response.json();
      return {
        success: true,
        user: data.user,
        token: data.token,
      };
    } catch {
      return {
        success: false,
        error: 'Unable to connect to authentication service. Please try again later.',
      };
    }
  }

  async signUp(credentials: SignUpCredentials): Promise<AuthResponse> {
    try {
      const response = await fetch(`${this.apiEndpoint}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        return {
          success: false,
          error: 'Unable to create account. Please check your information and try again.',
        };
      }

      const data = await response.json();
      return {
        success: true,
        user: data.user,
        token: data.token,
      };
    } catch {
      return {
        success: false,
        error: 'Unable to connect to authentication service. Please try again later.',
      };
    }
  }

  async signOut(): Promise<void> {
    try {
      await fetch(`${this.apiEndpoint}/logout`, { method: 'POST' });
    } catch {
      // Ignore
    }
  }

  async getCurrentSession(): Promise<AuthUser | null> {
    try {
      const response = await fetch(`${this.apiEndpoint}/session`);
      if (!response.ok) return null;
      const data = await response.json();
      return data.user || null;
    } catch {
      return null;
    }
  }
}
