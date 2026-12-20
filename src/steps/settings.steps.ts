import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { config } from '../config/env';
import { CustomWorld } from '../support/world';

// ---------- Share Platform Link ----------

Then('the clipboard should contain the Practice Admin portal address', async function (this: CustomWorld) {
  const clipboard = await this.page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard.replace(/\/$/, '')).toBe(config.practiceAdminUrl.replace(/\/$/, ''));
});

// ---------- Change Password (destructive): uses a SEPARATE account, never the main Super Admin ----------

Given('I am signed in as the change-password test account', async function (this: CustomWorld) {
  const email = process.env.CHANGE_PASSWORD_EMAIL;
  const password = process.env.CHANGE_PASSWORD_PASSWORD;
  if (!email || !password) return 'skipped'; // needs CHANGE_PASSWORD_EMAIL / _PASSWORD in .env
  if (email === config.superAdmin.email) throw new Error('Change Password must not use the main Super Admin account');
  await this.loginPage.goto();
  await this.loginPage.signIn(email, password);
  await expect(this.page).toHaveURL(/\/dashboard/, { timeout: 30_000 });
  this.remembered.originalPassword = password;
});

When('I change the password to a new valid password', async function (this: CustomWorld) {
  const page = this.changePasswordPage;
  const newPassword = `Auto${Date.now().toString().slice(-6)}@Aa`;
  this.remembered.newPassword = newPassword;
  await page.oldPassword.fill(String(this.remembered.originalPassword));
  await page.newPassword.fill(newPassword);
  await page.confirmPassword.fill(newPassword);
  this.assertSafeToClick('Change Password');
  await page.submitButton.click();
});

Then('the Change Password form should be cleared', async function (this: CustomWorld) {
  const page = this.changePasswordPage;
  for (const field of [page.oldPassword, page.newPassword, page.confirmPassword]) await expect(field).toHaveValue('');
});

Then('the password is changed back to the original afterwards', async function (this: CustomWorld) {
  const page = this.changePasswordPage;
  const original = String(this.remembered.originalPassword);
  await page.oldPassword.fill(String(this.remembered.newPassword));
  await page.newPassword.fill(original);
  await page.confirmPassword.fill(original);
  await page.submitButton.click();
  await expect(page.anyToast).toBeVisible();
  await expect(page.oldPassword).toHaveValue('');
});
