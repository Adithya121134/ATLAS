import { SignInCredentials, SignUpCredentials, AuthResponse, AuthUser } from '../../types/auth';

/**
 * Interface contract for authentication services.
 * Both MockAuthService and future RealAuthService implement this.
 */
export interface IAuthService {
  signIn(credentials: SignInCredentials): Promise<AuthResponse>;
  signUp(credentials: SignUpCredentials): Promise<AuthResponse>;
  signOut(): Promise<void>;
  getCurrentSession(): Promise<AuthUser | null>;
  sendPasswordReset?(email: string): Promise<boolean>;
}
