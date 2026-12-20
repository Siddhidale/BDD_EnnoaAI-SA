import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { config } from '../config/env';
import { CustomWorld } from '../support/world';

// Credentials come only from config (.env / Jenkins). They are never logged or written into step text.

Given('I am on the Sign In page', async function (this: CustomWorld) {
  await this.loginPage.goto();
  this.currentPage = this.loginPage;
  await expect(this.loginPage.emailInput).toBeVisible();
});

When('I sign in with valid Super Admin credentials', async function (this: CustomWorld) {
  const { email, password } = config.superAdmin;
  await this.loginPage.signIn(email, password);
});

When('I sign in as the Super Admin with the password {string}', async function (this: CustomWorld, password: string) {
  await this.loginPage.signIn(config.superAdmin.email, password);
});

When('I sign in with email {string} and password {string}', async function (this: CustomWorld, email: string, password: string) {
  await this.loginPage.signIn(email, password);
});

When('I sign in with valid non-Super-Admin credentials', async function (this: CustomWorld) {
  const email = process.env.NON_SUPERADMIN_EMAIL;
  const password = process.env.NON_SUPERADMIN_PASSWORD;
  if (!email || !password) return 'skipped'; // needs NON_SUPERADMIN_EMAIL / _PASSWORD in .env
  await this.loginPage.signIn(email, password);
});

When('I tick the {string} checkbox', async function (this: CustomWorld, _name: string) {
  // The only checkbox on Sign In is "Remember me" (it has no accessible name).
  await this.loginPage.rememberMeCheckbox.check();
});

When('I click the eye icon of the {string} field', async function (this: CustomWorld, _name: string) {
  await this.loginPage.passwordEyeButton.click();
});

Then('I should see the {string} checkbox', async function (this: CustomWorld, name: string) {
  await expect(this.loginPage.rememberMeCheckbox).toBeVisible();
  await expect(this.page.getByText(name, { exact: true })).toBeVisible();
});

Then('I should see a sign-in error message', async function (this: CustomWorld) {
  await expect(this.loginPage.serverError).toBeVisible();
  await expect(this.loginPage.serverError).not.toHaveText('');
});

Then('I should still be on the Sign In page', async function (this: CustomWorld) {
  await expect(this.page).toHaveURL(/\/login/);
  await expect(this.loginPage.signInButton).toBeVisible();
});

Then('I should be on the Dashboard', async function (this: CustomWorld) {
  await expect(this.page).toHaveURL(/\/dashboard/, { timeout: 30_000 });
  await expect(this.dashboardPage.overviewHeading).toBeVisible();
  this.currentPage = this.dashboardPage;
});

Then('the {string} field should contain the Super Admin email', async function (this: CustomWorld, name: string) {
  // Compare without printing the value in the error message
  const value = await this.loginPage.field(name).inputValue();
  expect(value === config.superAdmin.email, `${name} field should contain the Super Admin email`).toBe(true);
});

// ---------- Password pages ----------

Given('I am on the Set Password page as a first-time Super Admin', async function () {
  return 'skipped'; // needs a brand-new Super Admin account that has never signed in
});
