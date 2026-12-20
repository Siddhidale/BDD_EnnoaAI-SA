import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Practice Management list (/practice-management): three tabs, search, filter and table. */
export class PracticeListPage extends BasePage {
  readonly path = '/practice-management';
  readonly searchBox: Locator;
  /** Subscription filter. The Blocked tab has none. */
  readonly filter: Locator;
  /** Shown under the search box, e.g. "Search cannot contain only numbers". */
  readonly loadingRow: Locator;

  constructor(page: Page) {
    super(page);
    this.searchBox = page.getByPlaceholder('Search by Practice Name');
    this.filter = this.content.getByRole('combobox');
    this.loadingRow = this.content.getByRole('cell', { name: 'Loading...' });
  }

  protected override fields(): Record<string, Locator> {
    return { 'Search by Practice Name': this.searchBox };
  }

  async goto(): Promise<void> {
    await this.open(this.path);
  }

  /** Wait until the table shows real rows (or the empty message), not "Loading...". */
  async waitForTable(): Promise<void> {
    await this.tableRows.first().waitFor();
    await this.loadingRow.waitFor({ state: 'detached', timeout: 15_000 });
  }

  async selectFilter(option: string): Promise<void> {
    await this.filter.click();
    await this.page.getByRole('option', { name: option, exact: true }).click();
  }

  /** The practice name in a row. Its first cell shows an initials badge then the name, e.g. "DC\nDowntown Clinic". */
  async practiceName(row: Locator): Promise<string> {
    const text = await row.getByRole('cell').first().innerText();
    return text.split('\n').pop()!.trim();
  }
}

/** Practice Details (/practice-management/<id>): details, overview, admin and locations. */
export class PracticeDetailsPage extends BasePage {
  /** WARNING: opens the block popup. Confirming it blocks a real practice (@destructive). */
  readonly blockButton: Locator;
  readonly unblockButton: Locator;
  readonly reasonForBlock: Locator;

  constructor(page: Page) {
    super(page);
    this.blockButton = this.content.getByRole('button', { name: 'Block', exact: true });
    this.unblockButton = this.content.getByRole('button', { name: 'Unblock', exact: true });
    this.reasonForBlock = page.getByPlaceholder('Enter reason for block...');
  }

  protected override fields(): Record<string, Locator> {
    return { 'Reason for block': this.reasonForBlock };
  }

  /** A label paragraph on the details page, e.g. "Subscription Status". */
  label(text: string): Locator {
    return this.content.getByText(text, { exact: true }).first();
  }
}
