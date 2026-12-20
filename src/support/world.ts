import fs from 'fs';
import { IWorldOptions, setDefaultTimeout, setWorldConstructor, World } from '@cucumber/cucumber';
import { Browser, BrowserContext, BrowserContextOptions, Page } from '@playwright/test';
import { config } from '../config/env';
import { BasePage } from '../pages/BasePage';
import { BillingDetailsPage, BillingPage } from '../pages/BillingPages';
import { DashboardPage } from '../pages/DashboardPage';
import { LoginPage } from '../pages/LoginPage';
import { ForgotPasswordPage, NewPasswordPage } from '../pages/PasswordPages';
import { PracticeDetailsPage, PracticeListPage } from '../pages/PracticePages';
import { ChangePasswordPage, SettingsPage, SharePlatformLinkPage } from '../pages/SettingsPages';
import { CorporateRequestsTab, CouponsTab, PaymentLinkPage, PlansTab, SubscriptionPage } from '../pages/SubscriptionPages';
import { ensureSuperAdminState } from './auth';

setDefaultTimeout(60_000);

/**
 * The World is a fresh object for EVERY scenario. It holds that scenario's browser
 * context and page, gives steps the page objects, and carries data between steps.
 */
export class CustomWorld extends World {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;
  /** Options used for every context in this scenario (e.g. video recording). */
  contextOptions: BrowserContextOptions = {};
  /** The page object the scenario is on. Generic steps like 'I enter "x" in the "Email" field' use it. */
  currentPage?: BasePage;
  /** Values remembered between steps, e.g. a practice name or a row count. */
  remembered: Record<string, string | number> = {};
  /** True only for scenarios tagged @destructive (set in the Before hook). */
  allowDestructive = false;

  /**
   * Safety net: buttons that change real data, send emails or submit forms. Generic click
   * steps refuse them unless the scenario is tagged @destructive.
   */
  static readonly dangerousButtons = new Set([
    'Block', 'Unblock', 'Save Changes', 'Create Coupon', 'Create & Send Payment Link', 'Send',
    'Deactivate', 'Resend Link', 'Send reset link', 'Forgot Password?', 'Change Password',
    'Reset Password', 'Logout',
  ]);

  assertSafeToClick(buttonName: string): void {
    if (CustomWorld.dangerousButtons.has(buttonName) && !this.allowDestructive) {
      throw new Error(`Refusing to click "${buttonName}": it changes real data. Tag the scenario @destructive (and get approval) first.`);
    }
  }

  constructor(options: IWorldOptions) {
    super(options);
  }

  /** Record a Playwright trace in every context of this scenario (set in the Before hook). */
  recordTrace = false;

  async openContext(extra: BrowserContextOptions = {}): Promise<void> {
    this.context = await this.browser.newContext({ ...this.contextOptions, ...extra });
    if (this.recordTrace) await this.context.tracing.start({ screenshots: true, snapshots: true });
    this.page = await this.context.newPage();
  }

  /** Swap to a context that starts signed in as the Super Admin (saved storageState). */
  async useSuperAdminSession(): Promise<void> {
    const storageState = await ensureSuperAdminState(this.browser);
    // The context being replaced only showed a blank start page: drop its trace and video.
    if (this.recordTrace) await this.context.tracing.stop();
    const blankVideo = this.page.video();
    await this.context.close();
    if (blankVideo) fs.rmSync(await blankVideo.path(), { force: true });
    await this.openContext({ storageState });
  }

  /** Open a portal path and make the given page object the "current page". */
  async goTo<T extends BasePage>(path: string, pageObject: T): Promise<T> {
    await this.page.goto(new URL(path, config.baseUrl).toString());
    this.currentPage = pageObject;
    return pageObject;
  }

  // Page objects are cheap to create, so each getter returns a fresh one bound to the current page.
  get loginPage() { return new LoginPage(this.page); }
  get forgotPasswordPage() { return new ForgotPasswordPage(this.page); }
  get newPasswordPage() { return new NewPasswordPage(this.page); }
  get dashboardPage() { return new DashboardPage(this.page); }
  get practiceListPage() { return new PracticeListPage(this.page); }
  get practiceDetailsPage() { return new PracticeDetailsPage(this.page); }
  get billingPage() { return new BillingPage(this.page); }
  get billingDetailsPage() { return new BillingDetailsPage(this.page); }
  get settingsPage() { return new SettingsPage(this.page); }
  get changePasswordPage() { return new ChangePasswordPage(this.page); }
  get shareLinkPage() { return new SharePlatformLinkPage(this.page); }
  get subscriptionPage() { return new SubscriptionPage(this.page); }
  get plansTab() { return new PlansTab(this.page); }
  get corporateTab() { return new CorporateRequestsTab(this.page); }
  get paymentLinkPage() { return new PaymentLinkPage(this.page); }
  get couponsTab() { return new CouponsTab(this.page); }
}

setWorldConstructor(CustomWorld);
