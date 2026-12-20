import { Locator, Page } from '@playwright/test';
import { config } from '../config/env';

/** Escape text so it can be used inside a RegExp. */
export const escapeRegex = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Shared helpers for every page object. */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Field names this page understands, mapped to locators. Pages override this. */
  protected fields(): Record<string, Locator> {
    return {};
  }

  /** Open a path on the portal, e.g. "/login". */
  async open(path: string): Promise<void> {
    await this.page.goto(new URL(path, config.baseUrl).toString());
  }

  /**
   * Look up an input by its visible name. The portal's labels are plain paragraphs that
   * aren't linked to inputs, so each page maps names to placeholders; getByLabel is a fallback.
   */
  field(name: string): Locator {
    return this.fields()[name] ?? this.page.getByLabel(name, { exact: true });
  }

  /**
   * The innermost content area. Settings pages nest a second <main> inside the first,
   * so "last" always gives the one with the page content.
   */
  get content(): Locator {
    return this.page.getByRole('main').last();
  }

  /** Tabs are buttons whose name may end with a count once loaded, e.g. "Active Practices (25)". */
  tab(name: string): Locator {
    return this.page.getByRole('button', { name: new RegExp(`^${escapeRegex(name)}( \\(\\d+\\))?$`) });
  }

  /** The back arrow on detail pages: the first button in the content area, with no accessible name. */
  get backButton(): Locator {
    return this.content.getByRole('button').first();
  }

  get dialog(): Locator {
    return this.page.getByRole('dialog');
  }

  /** Toasts appear in the "Notifications" region (the app uses the Sonner toast library). */
  get toastRegion(): Locator {
    return this.page.getByRole('region', { name: /Notifications/ });
  }

  toast(text: string): Locator {
    return this.toastRegion.getByText(text, { exact: true });
  }

  /** Any toast at all (used where the KT doc says "the server's message"). */
  get anyToast(): Locator {
    return this.toastRegion.getByRole('listitem').first();
  }

  /** Data rows of the first table on the page (the header row excluded). */
  get tableRows(): Locator {
    return this.content.getByRole('rowgroup').last().getByRole('row');
  }

  get tableHeaders(): Locator {
    return this.content.getByRole('columnheader');
  }
}
