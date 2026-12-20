import { DataTable, Then, When } from '@cucumber/cucumber';
import { expect, Locator } from '@playwright/test';
import { columnValues, dataRows, headers } from '../utils/table';
import { CustomWorld } from '../support/world';

/** Find a field on the current page object by its visible name (e.g. "Email"). */
export function fieldOf(world: CustomWorld, name: string): Locator {
  if (!world.currentPage) throw new Error('No current page: navigate to a page before using field steps');
  return world.currentPage.field(name);
}

/** Read a one-column data table as a list of strings. */
export const listOf = (table: DataTable): string[] => table.raw().map((row) => row[0]);

// ---------- Text, messages and toasts ----------

async function expectTextVisible(this: CustomWorld, text: string): Promise<void> {
  await expect(this.page.getByText(text, { exact: true }).first()).toBeVisible();
}
// Three wordings for readability in the features; they all check that the exact text is visible.
Then('I should see the text {string}', expectTextVisible);
Then('I should see the message {string}', expectTextVisible);
Then('I should see the validation message {string}', expectTextVisible);

Then('I should not see the text {string}', async function (this: CustomWorld, text: string) {
  await expect(this.page.getByText(text, { exact: true })).toHaveCount(0);
});

Then('I should see the labels:', async function (this: CustomWorld, table: DataTable) {
  for (const label of listOf(table)) {
    await expect(this.page.getByText(label, { exact: true }).first(), `label "${label}"`).toBeVisible();
  }
});

Then('I should see the toast {string}', async function (this: CustomWorld, text: string) {
  await expect(this.currentPage!.toast(text)).toBeVisible();
});

Then('I should see a toast', async function (this: CustomWorld) {
  await expect(this.currentPage!.anyToast).toBeVisible();
});

// ---------- Dialogs ----------

Then('I should see the dialog text {string}', async function (this: CustomWorld, text: string) {
  await expect(this.currentPage!.dialog.getByText(text, { exact: true })).toBeVisible();
});

Then('the dialog should be closed', async function (this: CustomWorld) {
  await expect(this.currentPage!.dialog).toHaveCount(0);
});

When('I confirm with the {string} button', async function (this: CustomWorld, name: string) {
  this.assertSafeToClick(name);
  await this.page.getByRole('dialog').getByRole('button', { name, exact: true }).click();
});

// ---------- Fields ----------

/**
 * Fill a field and leave it. An empty value ("") means "touch the field and leave it empty",
 * which is how the app's "... is required" messages are triggered.
 */
When('I enter {string} in the {string} field', async function (this: CustomWorld, value: string, name: string) {
  const field = fieldOf(this, name);
  if (value === '') {
    await field.fill('1');
    await field.fill('');
  } else {
    await field.fill(value);
  }
  await field.blur();
});

/** Type key by key (like a person), replacing what's there. Use it where the app filters keystrokes. */
When('I type {string} in the {string} box', async function (this: CustomWorld, value: string, name: string) {
  const field = fieldOf(this, name);
  await field.click();
  await field.press('ControlOrMeta+a');
  await field.press('Delete');
  await field.pressSequentially(value);
});

When('I leave the {string} field', async function (this: CustomWorld, name: string) {
  await fieldOf(this, name).blur();
});

Then('I should see the {string} field', async function (this: CustomWorld, name: string) {
  await expect(fieldOf(this, name)).toBeVisible();
});

Then('I should not see the {string} field', async function (this: CustomWorld, name: string) {
  await expect(fieldOf(this, name)).toBeHidden();
});

async function expectFieldValue(this: CustomWorld, name: string, value: string): Promise<void> {
  await expect(fieldOf(this, name)).toHaveValue(value);
}
Then('the {string} field should contain {string}', expectFieldValue);
Then('the {string} box should contain {string}', expectFieldValue);

Then('the {string} box should contain {int} characters', async function (this: CustomWorld, name: string, count: number) {
  expect((await fieldOf(this, name).inputValue()).length).toBe(count);
});

Then('the {string} field should hide its text', async function (this: CustomWorld, name: string) {
  await expect(fieldOf(this, name)).toHaveAttribute('type', 'password');
});

Then('the {string} field should show its text', async function (this: CustomWorld, name: string) {
  await expect(fieldOf(this, name)).toHaveAttribute('type', 'text');
});

// ---------- Buttons, links and options ----------

When('I click the {string} button', async function (this: CustomWorld, name: string) {
  this.assertSafeToClick(name);
  await this.page.getByRole('button', { name, exact: true }).click();
  // Buttons that open another page: switch the page object used by the field steps.
  if (name === 'Create New Payment Link') this.currentPage = this.paymentLinkPage;
  if (name === 'Corporate Plan Requests') this.currentPage = this.corporateTab;
});

Then('the {string} button should be {word}', async function (this: CustomWorld, name: string, state: string) {
  const button = this.page.getByRole('button', { name, exact: true });
  if (state === 'disabled') await expect(button).toBeDisabled();
  else if (state === 'enabled') await expect(button).toBeEnabled();
  else throw new Error(`Unknown button state "${state}": use "enabled" or "disabled"`);
});

Then('I should see the {string} button', async function (this: CustomWorld, name: string) {
  await expect(this.page.getByRole('button', { name, exact: true })).toBeVisible();
});

Then('I should not see the {string} button', async function (this: CustomWorld, name: string) {
  await expect(this.page.getByRole('button', { name, exact: true })).toHaveCount(0);
});

// "Forgot Password?" looks like a link but is a <button>, so accept either role.
Then('I should see the {string} link', async function (this: CustomWorld, name: string) {
  const linkOrButton = this.page
    .getByRole('link', { name, exact: true })
    .or(this.page.getByRole('button', { name, exact: true }));
  await expect(linkOrButton).toBeVisible();
});

When('I choose the {string} option', async function (this: CustomWorld, name: string) {
  // Click, then wait for the checked state. A dialog's form can reset just after it opens and
  // undo an early click, so retry the click until the radio stays checked.
  const radio = this.page.getByRole('radio', { name, exact: true });
  await expect(async () => {
    await radio.click();
    await expect(radio).toBeChecked({ timeout: 1_000 });
  }).toPass({ timeout: 10_000 });
});

Then('the {string} option should be selected', async function (this: CustomWorld, name: string) {
  await expect(this.page.getByRole('radio', { name, exact: true })).toBeChecked();
});

// ---------- Tabs ----------

When('I open the {string} tab', async function (this: CustomWorld, name: string) {
  await this.currentPage!.tab(name).click();
  // Subscription Management tabs each have their own page object
  const tabPages: Record<string, () => CustomWorld['currentPage']> = {
    Plans: () => this.plansTab,
    'Corporate Plan Requests': () => this.corporateTab,
    Coupons: () => this.couponsTab,
  };
  if (tabPages[name]) {
    this.currentPage = tabPages[name]();
    // Opening a Subscription tab rewrites the address (?tab=...). Wait for it and for the tab's
    // content, otherwise a dialog opened straight away can be re-rendered away (flaky tests).
    const tabParam: Record<string, RegExp> = {
      Plans: /subscription-management(\?tab=plan)?$/, // note: "plan", singular
      'Corporate Plan Requests': /\?tab=corporate-plan-requests$/,
      Coupons: /\?tab=coupons$/,
    };
    await expect(this.page).toHaveURL(tabParam[name]);
    await expect(this.subscriptionPage.tabMarkers[name]).toBeVisible();
    await this.page.waitForLoadState('networkidle');
  }
});

Then('I should see the tabs:', async function (this: CustomWorld, table: DataTable) {
  for (const name of listOf(table)) await expect(this.currentPage!.tab(name)).toBeVisible();
});

// ---------- Tables ----------

Then('the table should show the columns {string}', async function (this: CustomWorld, columns: string) {
  const content = this.currentPage!.content;
  await expect(content.getByRole('columnheader').first()).toBeVisible();
  expect(await headers(content)).toEqual(columns.split(',').map((c) => c.trim()));
});

Then('every row should show {string} in the {string} column', async function (this: CustomWorld, value: string, column: string) {
  const content = this.currentPage!.content;
  await expect(dataRows(content).first()).not.toHaveText(/Loading/);
  const values = await columnValues(content, column);
  expect(values.length).toBeGreaterThan(0);
  for (const v of values) expect(v).toBe(value);
});

// ---------- Browser ----------

When('I refresh the page', async function (this: CustomWorld) {
  await this.page.reload();
});

When('I click the back arrow', async function (this: CustomWorld) {
  await this.currentPage!.backButton.click();
});

When('I scroll to the bottom of the page', async function (this: CustomWorld) {
  await this.page.mouse.move(700, 500);
  await this.page.mouse.wheel(0, 20_000);
});
