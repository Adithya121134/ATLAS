import { IAuthService } from './authService';
import { MockAuthService } from './mockAuthService';

// Default to MockAuthService for development environment.
// Can be swapped for RealAuthService when real enterprise authentication is configured.
export const authService: IAuthService = new MockAuthService();

export * from './authService';
export * from './mockAuthService';
export * from './realAuthService';
