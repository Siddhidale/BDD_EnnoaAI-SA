import { Locator, Page } from '@playwright/test';
import { SettingsPage } from './SettingsPages';

/**
 * Settings > Subscription Management. Tabs: Plans, Corporate Plan Requests, Coupons.
 * The chosen tab is kept in the address (?tab=corporate-plan-requests / ?tab=coupons).
 */
export class SubscriptionPage extends SettingsPage {
  readonly path = '/settings/subscription-management';
  /** Something only visible on each tab, used to check which tab is selected. */
  readonly tabMarkers: Record<string, Locator>;

  constructor(page: Page) {
    super(page);
    this.tabMarkers = {
      Plans: page.getByRole('button', { name: 'Edit Plan' }).first(),
      'Corporate Plan Requests': page.getByRole('button', { name: 'Create New Payment Link' }),
      Coupons: page.getByRole('button', { name: 'Create New Coupon' }),
    };
  }

  async goto(): Promise<void> {
    await this.open(this.path);
  }
}

/** Plans tab and its Edit Plan dialog. Save Changes updates a REAL price linked to Stripe. */
export class PlansTab extends SubscriptionPage {
  readonly planCards: Locator;
  readonly firstLocationPrice: Locator;
  readonly additionalLocationsPrice: Locator;
  readonly saveChangesButton: Locator;

  constructor(page: Page) {
    super(page);
    // A plan card is the innermost block holding an "Edit Plan" button and the plan's prices.
    this.planCards = this.content
      .locator('div')
      .filter({ has: page.getByRole('button', { name: 'Edit Plan' }) })
      .filter({ has: page.getByText('First Location', { exact: true }) })
      .filter({ hasNot: page.getByText('Disclaimer', { exact: false }) });
    // Inside the dialog both inputs have the placeholder "Enter price": first = First Location.
    this.firstLocationPrice = this.dialog.getByPlaceholder('Enter price').nth(0);
    this.additionalLocationsPrice = this.dialog.getByPlaceholder('Enter price').nth(1);
    this.saveChangesButton = this.dialog.getByRole('button', { name: 'Save Changes' });
  }

  protected override fields(): Record<string, Locator> {
    return {
      'First Location Price': this.firstLocationPrice,
      'Additional Locations Price': this.additionalLocationsPrice,
    };
  }

  editPlanButton(index = 0): Locator {
    return this.page.getByRole('button', { name: 'Edit Plan' }).nth(index);
  }
}

/** Corporate Plan Requests tab. Resend Link sends a REAL email (@destructive). */
export class CorporateRequestsTab extends SubscriptionPage {
  readonly searchBox: Locator;
  readonly statusFilter: Locator;

  constructor(page: Page) {
    super(page);
    this.searchBox = page.getByPlaceholder('Search by Admin name');
    this.statusFilter = this.content.getByRole('combobox');
  }

  protected override fields(): Record<string, Locator> {
    return { 'Search by Admin name': this.searchBox };
  }
}

/** Create New Payment Link page. "Create & Send Payment Link" sends a REAL Stripe link (@destructive). */
export class PaymentLinkPage extends SettingsPage {
  readonly userSearch: Locator;
  readonly locations: Locator;
  readonly locationsMinus: Locator;
  readonly locationsPlus: Locator;
  readonly planPrice: Locator;
  readonly createAndSendButton: Locator;

  constructor(page: Page) {
    super(page);
    this.userSearch = page.getByPlaceholder('Search by User name or Email Address');
    // The locations box has no placeholder or label: it sits between the "-" and "+" buttons.
    const stepper = this.content.locator('div').filter({ has: page.getByText('Number of Locations*', { exact: true }) }).last();
    this.locations = stepper.getByRole('textbox');
    this.locationsMinus = stepper.getByRole('button').first();
    this.locationsPlus = stepper.getByRole('button').last();
    this.planPrice = page.getByPlaceholder('Enter plan price');
    this.createAndSendButton = page.getByRole('button', { name: 'Create & Send Payment Link' });
  }

  protected override fields(): Record<string, Locator> {
    return {
      'Search User / Email Address': this.userSearch,
      'Number of Locations': this.locations,
      'Plan Price': this.planPrice,
    };
  }
}

/** Coupons tab, the Create New Coupon dialog and the row action menu (Share / Deactivate). */
export class CouponsTab extends SubscriptionPage {
  readonly statusFilter: Locator;
  readonly durationSelect: Locator;
  readonly quantitySelect: Locator;

  constructor(page: Page) {
    super(page);
    this.statusFilter = this.content.getByRole('combobox');
    this.durationSelect = this.dialog.getByRole('combobox').nth(0);
    this.quantitySelect = this.dialog.getByRole('combobox').nth(1);
  }

  protected override fields(): Record<string, Locator> {
    const d = this.dialog;
    return {
      'Coupon Name': d.getByPlaceholder('Enter coupon name'),
      'Coupon Code': d.getByPlaceholder('Enter coupon code'),
      'Discount Percentage': d.getByPlaceholder('Enter discount percentage'),
      'Discount Amount': d.getByPlaceholder('Enter discount amount'),
      'Valid Number of Users': d.getByPlaceholder('Enter number of users'),
      'Valid Date': d.getByPlaceholder('MM/DD/YYYY'),
    };
  }

  radio(name: string): Locator {
    return this.dialog.getByRole('radio', { name, exact: true });
  }

  /** Each row's Actions cell holds one unnamed button that opens a menu with Share / Deactivate. */
  actionsButton(row: Locator): Locator {
    return row.getByRole('cell').last().getByRole('button');
  }

  menuItem(name: string): Locator {
    return this.page.getByRole('menuitem', { name, exact: true });
  }

  async selectInDialog(select: Locator, option: string): Promise<void> {
    await select.click();
    await this.page.getByRole('option', { name: option, exact: true }).click();
  }
}
