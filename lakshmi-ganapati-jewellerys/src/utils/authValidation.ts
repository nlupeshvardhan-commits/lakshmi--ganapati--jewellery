export function validateAdminPasswordPair(
  password: string,
  confirmPassword: string,
): string | null {
  if (password.length < 8) {
    return 'Admin password must be at least 8 characters long.';
  }
  if (password.length > 128) {
    return 'Admin password must be 128 characters or fewer.';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Admin password must include at least one letter and one number.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match. Please re-enter the same password.';
  }
  return null;
}

export function isValidAdminEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) && trimmed.length <= 160;
}

export function formatFirebaseAuthError(err: unknown): {
  message: string;
  needsConsoleEmailProvider: boolean;
} {
  const raw = err instanceof Error ? err.message : String(err || '');
  const codeMatch = raw.match(/auth\/[a-z0-9-]+/i);
  const code = codeMatch ? codeMatch[0].toLowerCase() : '';

  switch (code) {
    case 'auth/operation-not-allowed':
      return {
        message:
          'Email & Password sign-in is not enabled yet in Firebase Authentication. Enable the Email/Password provider in Firebase Console (Authentication → Sign-in method) to use password login.',
        needsConsoleEmailProvider: true,
      };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        message:
          'Incorrect admin email or password. If you have not set a password yet, sign in with Google first and create your admin password inside the dashboard.',
        needsConsoleEmailProvider: false,
      };
    case 'auth/weak-password':
      return {
        message: 'Please choose a stronger password (at least 8 characters with letters and numbers).',
        needsConsoleEmailProvider: false,
      };
    case 'auth/requires-recent-login':
      return {
        message:
          'For security, please re-confirm your identity (enter your current password or sign in with Google again) before changing the password.',
        needsConsoleEmailProvider: false,
      };
    case 'auth/too-many-requests':
      return {
        message: 'Too many login attempts. Please wait a few minutes and try again.',
        needsConsoleEmailProvider: false,
      };
    case 'auth/popup-closed-by-user':
      return {
        message: 'Sign-in window was closed before completing verification.',
        needsConsoleEmailProvider: false,
      };
    default:
      return {
        message: raw || 'Authentication failed. Please verify your credentials and try again.',
        needsConsoleEmailProvider: false,
      };
  }
}
