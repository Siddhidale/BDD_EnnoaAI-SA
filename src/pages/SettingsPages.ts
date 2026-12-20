import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * The Settings area (/settings/...). Its left menu items are plain paragraphs (not links),
 * inside the "complementary" landmark. "Logout" there opens a confirmation dialog.
 */
export class SettingsPage extends BasePage {
  readonly sidebar: Locator;

  constructor(page: Page) {
    super(page);
    this.sidebar = page.getByRole('complementary');
  }

  menuItem(name: string): Locator {
    return this.sidebar.getByText(name, { exact: true });
  }
}

/** Settings > Change Password. Submitting changes a REAL password (@destructive, separate account). */
export class ChangePasswordPage extends SettingsPage {
  readonly oldPassword: Locator;
  readonly newPassword: Locator;
  readonly confirmPassword: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.oldPassword = page.getByPlaceholder('Enter old password');
    this.newPassword = page.getByPlaceholder('Enter new password');
    this.confirmPassword = page.getByPlaceholder('Confirm new password');
    this.submitButton = page.getByRole('button', { name: 'Change Password', exact: true });
  }

  protected override fields(): Record<string, Locator> {
    return {
      'Old Password': this.oldPassword,
      'New Password': this.newPassword,
      'Confirm New Password': this.confirmPassword,
    };
  }
}

/** Settings > Share Platform Link (/settings/link). Copy Link only writes to the clipboard: safe. */
export class SharePlatformLinkPage extends SettingsPage {
  readonly copyLinkButton: Locator;

  constructor(page: Page) {
    super(page);
    this.copyLinkButton = page.getByRole('button', { name: 'Copy Link' });
  }
}
