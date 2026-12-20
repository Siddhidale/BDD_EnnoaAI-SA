import { DataTable, Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { config } from '../config/env';
import { routeFor } from '../config/routes';
import { BasePage, escapeRegex } from '../pages/BasePage';
import { invalidateSuperAdminState } from '../support/auth';
import { CustomWorld } from '../support/world';
import { listOf } from './common.steps';

/** The page object for each page name used in feature files. */
function pageObjectFor(world: CustomWorld, name: string): BasePage {
  const pages: Record<string, () => BasePage> = {
    'Sign In': () => world.loginPage,
    'Forgot Password': () => world.forgotPasswordPage,
    'Reset Password': () => world.newPasswordPage,
    'Set Password': () => world.newPasswordPage,
    Dashboard: () => world.dashboardPage,
    'Practice Management': () => world.practiceListPage,
    'Billing Management': () => world.billingPage,
    'Billing Details': () => world.billingDetailsPage,
    'Change Password': () => world.changePasswordPage,
    'Subscription Management': () => world.plansTab,
    'Create New Payment Link': () => world.paymentLinkPage,
    'Share Platform Link': () => world.shareLinkPage,
  };
  if (!pages[name]) throw new Error(`No page object for "${name}"`);
  return pages[name]();
}

// ---------- Signing in ----------

Given('I am signed in as a Super Admin', async function (this: CustomWorld) {
  await this.useSuperAdminSession();
});

/** A brand-new login in this scenario's own context (types the credentials: tag the scenario @fresh-login). */
Given('I am signed in with a fresh Super Admin login', async function (this: CustomWorld) {
  await this.loginPage.goto();
  const { email, password } = config.superAdmin;
  await this.loginPage.signIn(email, password);
  await expect(this.page).toHaveURL(/\/dashboard/, { timeout: 30_000 });
  this.currentPage = this.dashboardPage;
});

Given('I am on the Dashboard', async function (this: CustomWorld) {
  await this.goTo('/dashboard', this.dashboardPage);
  await expect(this.dashboardPage.overviewHeading).toBeVisible();
});

Given('I am on the {string} page', async function (this: CustomWorld, name: string) {
  if (name === 'Share Platform Link') {
    // Let the test read the clipboard (Chromium only; other browsers don't support these permissions)
    await this.context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
  }
  await this.goTo(routeFor(name), pageObjectFor(this, name));
});

When('I open the {string} page address directly', async function (this: CustomWorld, name: string) {
  await this.goTo(routeFor(name), pageObjectFor(this, name));
});

When('I open the address {string}', async function (this: CustomWorld, path: string) {
  await this.page.goto(new URL(path, config.baseUrl).toString());
});

// ---------- Where am I? ----------

Then('I should be on the {string} page', async function (this: CustomWorld, name: string) {
  await expect(this.page).toHaveURL(new RegExp(`${escapeRegex(routeFor(name))}(\\?.*)?$`), { timeout: 15_000 });
  this.currentPage = pageObjectFor(this, name);
});

Then('I should be on the Sign In page', async function (this: CustomWorld) {
  await expect(this.page).toHaveURL(/\/login$/, { timeout: 15_000 });
  await expect(this.loginPage.signInButton).toBeVisible();
  this.currentPage = this.loginPage;
});

// ---------- Settings menu and logout ----------

Then('the Settings menu should show:', async function (this: CustomWorld, table: DataTable) {
  for (const item of listOf(table)) await expect(this.settingsPage.menuItem(item)).toBeVisible();
});

When('I click {string} in the Settings menu', async function (this: CustomWorld, item: string) {
  await this.settingsPage.menuItem(item).click();
});

/** Settings gear -> "Logout" in the left menu -> confirm. Ends this browser session. */
When('I log out', async function (this: CustomWorld) {
  await this.dashboardPage.settingsGear.click();
  await this.settingsPage.menuItem('Logout').click();
  await this.page.getByRole('dialog').getByRole('button', { name: 'Logout', exact: true }).click();
  await expect(this.page).toHaveURL(/\/login$/, { timeout: 15_000 });
  this.currentPage = this.loginPage;
  // In case logging out also ends other sessions on the server, sign in again next time.
  invalidateSuperAdminState();
});
