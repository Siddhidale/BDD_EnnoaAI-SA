import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Forgot Password (/forgot-password). "Send reset link" sends a REAL email: @destructive only. */
export class ForgotPasswordPage extends BasePage {
  readonly sendResetLinkButton: Locator;

  constructor(page: Page) {
    super(page);
    this.sendResetLinkButton = page.getByRole('button', { name: 'Send reset link' });
  }
}

/**
 * Reset Password (/reset-password) and Set Password (/set-password) share the same two fields.
 * Both inputs have the placeholder "Enter new password", so we tell them apart by name attribute.
 */
export class NewPasswordPage extends BasePage {
  readonly newPasswordInput: Locator;
  readonly confirmPasswordInput: Locator;

  constructor(page: Page) {
    super(page);
    this.newPasswordInput = page.locator('input[name="password"]');
    this.confirmPasswordInput = page.locator('input[name="confirmPassword"]');
  }

  protected override fields(): Record<string, Locator> {
    return { 'New Password': this.newPasswordInput, 'Confirm New Password': this.confirmPasswordInput };
  }
}
