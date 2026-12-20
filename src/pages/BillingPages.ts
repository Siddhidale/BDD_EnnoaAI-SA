import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Billing Management (/billing-management): total revenue, practice filter and invoice table. */
export class BillingPage extends BasePage {
  readonly path = '/billing-management';
  readonly totalRevenue: Locator;
  /** Looks like a search box but works as a dropdown of practice names. */
  readonly practiceFilter: Locator;

  constructor(page: Page) {
    super(page);
    this.totalRevenue = page.getByText(/^Total Revenue: /);
    this.practiceFilter = page.getByPlaceholder('Search by Practice Name');
  }

  protected override fields(): Record<string, Locator> {
    return { 'Search by Practice Name': this.practiceFilter };
  }
}

/** Billing Details (/billing-details): one invoice. Only reachable by clicking a row. */
export class BillingDetailsPage extends BasePage {
  label(text: string): Locator {
    return this.content.getByText(text, { exact: true }).first();
  }
}
