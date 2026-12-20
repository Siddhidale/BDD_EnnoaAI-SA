import { Locator, Page } from '@playwright/test';
import { BasePage, escapeRegex } from './BasePage';

/** Dashboard (/dashboard): overview cards, designation cards, subscription counts and three charts. */
export class DashboardPage extends BasePage {
  readonly overviewHeading: Locator;
  readonly overviewFilter: Locator;
  readonly avatar: Locator;
  /** The gear icon has no accessible name: it is the last button in the top banner. It opens Settings. */
  readonly settingsGear: Locator;

  constructor(page: Page) {
    super(page);
    this.overviewHeading = page.getByText('Overview Analysis', { exact: true });
    this.overviewFilter = this.section('Overview Analysis').getByRole('combobox').first();
    this.avatar = page.getByRole('banner').getByText(/^[A-Z]{1,2}$/);
    this.settingsGear = page.getByRole('banner').getByRole('button').last();
  }

  navLink(name: string): Locator {
    return this.page.getByRole('banner').getByRole('navigation').getByRole('link', { name, exact: true });
  }

  /**
   * A dashboard block, found as the innermost element containing its title AND a filter.
   * The blocks have no landmarks or test ids, so this is the most stable option.
   * ("Total Analysis Reports Generated" is both a card and a chart title; the chart is the later one.)
   */
  section(title: string | RegExp): Locator {
    const titleText = typeof title === 'string' ? new RegExp(`^${escapeRegex(title)}$`) : title;
    return this.page
      .locator('div')
      .filter({ has: this.page.getByText(titleText) })
      .filter({ has: this.page.getByRole('combobox') })
      .last();
  }

  /** A card's value: the paragraph following its title, inside the same card. */
  card(title: string): Locator {
    return this.page.locator('div').filter({ has: this.page.getByText(title, { exact: true }) }).last();
  }

  get subscriptionOverview(): Locator {
    return this.page
      .locator('div')
      .filter({ has: this.page.getByText('Current Subscription Plans Overview', { exact: true }) })
      .filter({ has: this.page.getByText('Cancelled Accounts', { exact: true }) })
      .last();
  }

  get designationTitle(): Locator {
    return this.page.getByText(/^Total Dental \/ Surgical Assistant \(\d+\)$/);
  }

  async selectOption(combobox: Locator, option: string): Promise<void> {
    await combobox.click();
    await this.page.getByRole('option', { name: option, exact: true }).click();
  }
}
