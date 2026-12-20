import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Sign In page (/login).
 * The visible "Email *" / "Password *" labels are plain paragraphs that aren't linked to
 * the inputs, so getByLabel doesn't work here and we locate the inputs by placeholder.
 */
export class LoginPage extends BasePage {
  readonly path = '/login';

  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly forgotPasswordButton: Locator;
  readonly rememberMeCheckbox: Locator;
  /** The eye icon has no accessible name, so we find it as the button inside the password group. */
  readonly passwordEyeButton: Locator;
  /**
   * The server's sign-in error (e.g. "User not found by : <email>"). It has no role or test id,
   * so it is "a paragraph in the form that is not a fixed label and not a field validation message".
   * Ask the developers to add role="alert" so this can become getByRole('alert').
   */
  readonly serverError: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByPlaceholder('Enter email address');
    this.passwordInput = page.getByPlaceholder('Enter password');
    this.signInButton = page.getByRole('button', { name: 'Sign In', exact: true });
    // WARNING: clicking this immediately sends a real reset email (only in @destructive scenarios).
    this.forgotPasswordButton = page.getByRole('button', { name: 'Forgot Password?' });
    this.rememberMeCheckbox = page.getByRole('checkbox');
    this.passwordEyeButton = page.getByRole('group').filter({ has: this.passwordInput }).getByRole('button');
    this.serverError = page
      .locator('form p:not(.text-red-500)')
      .filter({ hasNotText: /^(Sign In|Enter your login credentials to continue\.|Email \*|Password \*|Remember me)$/ });
  }

  protected override fields(): Record<string, Locator> {
    return { Email: this.emailInput, Password: this.passwordInput };
  }

  async goto(): Promise<void> {
    await this.open(this.path);
  }

  /** Fill both fields and submit. Never log these values. */
  async signIn(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }
}
