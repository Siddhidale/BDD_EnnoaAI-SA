import fs from 'fs';
import path from 'path';
import { Browser } from '@playwright/test';
import { config } from '../config/env';
import { LoginPage } from '../pages/LoginPage';

/** A saved session younger than this is reused instead of signing in again. */
const MAX_AGE_MS = 30 * 60 * 1000;

let pending: Promise<string> | undefined;

/**
 * Sign in ONCE as the Super Admin and save the session (cookies + localStorage) to
 * .auth/superadmin.json, so other scenarios can start already signed in.
 * Runs in its own context with no video or screenshots, so the credentials are never recorded.
 */
export function ensureSuperAdminState(browser: Browser): Promise<string> {
  pending ??= createState(browser).catch((err) => {
    pending = undefined; // let the next scenario retry
    throw err;
  });
  return pending;
}

/**
 * Forget the saved session, e.g. after a scenario logs out (logging out may end the
 * session on the server too). The next scenario that needs it signs in again.
 */
export function invalidateSuperAdminState(): void {
  pending = undefined;
  fs.rmSync(config.authStatePath, { force: true });
}

async function createState(browser: Browser): Promise<string> {
  const file = config.authStatePath;
  if (fs.existsSync(file) && Date.now() - fs.statSync(file).mtimeMs < MAX_AGE_MS) {
    return file;
  }
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    const { email, password } = config.superAdmin;
    await loginPage.signIn(email, password);
    await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 30_000 });
    fs.mkdirSync(path.dirname(file), { recursive: true });
    await context.storageState({ path: file });
    return file;
  } finally {
    await context.close();
  }
}
