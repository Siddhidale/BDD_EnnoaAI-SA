import dotenv from 'dotenv';
import path from 'path';

// Load .env from the project root (git-ignored). In Jenkins the same variables
// come from Jenkins Credentials instead, so a missing .env file is fine there.
dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

/** Read a required variable. The error names the variable but never prints a value. */
function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

export const config = {
  /** Site root, e.g. https://qa-sa.ennoa.ai (a trailing /login in BASE_URL is dropped). */
  get baseUrl(): string {
    return new URL(requireEnv('BASE_URL')).origin;
  },
  /** Main Super Admin account. Read lazily so scenarios that don't sign in work without it. */
  get superAdmin(): { email: string; password: string } {
    return { email: requireEnv('SUPERADMIN_EMAIL'), password: requireEnv('SUPERADMIN_PASSWORD') };
  },
  /** Practice Admin portal address that "Copy Link" puts on the clipboard (not a secret). */
  practiceAdminUrl: process.env.PRACTICE_ADMIN_URL ?? 'https://qa-app.ennoa.ai',
  headless: process.env.HEADLESS !== 'false',
  browser: (process.env.BROWSER ?? 'chromium') as 'chromium' | 'firefox' | 'webkit',
  /** Where the saved Super Admin login session is stored (git-ignored). */
  authStatePath: path.resolve(__dirname, '../../.auth/superadmin.json'),
};
