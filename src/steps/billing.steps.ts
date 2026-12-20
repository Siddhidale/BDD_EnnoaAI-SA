import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { columnValues, dataRows, isEmpty, lastLine } from '../utils/table';
import { CustomWorld } from '../support/world';

/** "$119.00", "$1,234.50": dollars, thousands separators, exactly two decimals. */
const MONEY = /^\$\d{1,3}(,\d{3})*\.\d{2}$/;

async function waitForInvoices(world: CustomWorld): Promise<void> {
  await expect(dataRows(world.billingPage.content).first()).toBeVisible();
  await expect(dataRows(world.billingPage.content).first()).not.toHaveText(/Loading/);
}

Then('the total revenue should be shown as {string}', async function (this: CustomWorld, _format: string) {
  await expect(this.billingPage.totalRevenue).toHaveText(/^Total Revenue: \$[\d,]+\.\d{2}$/);
});

Then('every value in the {string} column should look like {string}', async function (this: CustomWorld, column: string, _example: string) {
  await waitForInvoices(this);
  const values = await columnValues(this.billingPage.content, column);
  const wrong = values.filter((v) => !MONEY.test(v));
  expect(wrong, `badly formatted ${column} values`).toEqual([]);
});

When('I choose the practice of the first invoice in the {string} filter', async function (this: CustomWorld, _name: string) {
  await waitForInvoices(this);
  const [practice] = await columnValues(this.billingPage.content, 'Practice Name');
  this.remembered.practiceName = practice;
  // The filter is a dropdown: click to open it, type to narrow it, then pick an option.
  // QA has several practices with the SAME name (e.g. 10 x "Wellcare"), so try each
  // matching option until one shows invoices.
  const filter = this.billingPage.practiceFilter;
  const options = this.page.getByRole('option').filter({ hasText: practice });
  const openList = async () => {
    await filter.click();
    await filter.fill(practice);
    await expect(options.first()).toBeVisible();
  };
  await openList();
  const optionCount = await options.count();
  for (let i = 0; i < optionCount; i++) {
    if (i > 0) {
      await this.page.reload(); // start each attempt from the unfiltered list
      await waitForInvoices(this);
      await openList();
    }
    await options.nth(i).click();
    const hasInvoices = await expect
      .poll(async () => !(await isEmpty(this.billingPage.content)) && (await columnValues(this.billingPage.content, 'Practice Name')).every((p) => p === practice), { timeout: 5_000 })
      .toBe(true)
      .then(() => true, () => false);
    if (hasInvoices) return;
  }
  throw new Error(`None of the ${optionCount} "${practice}" options in the filter shows any invoices`);
});

Then('every row should show that practice in the {string} column', async function (this: CustomWorld, column: string) {
  await expect
    .poll(async () => [...new Set(await columnValues(this.billingPage.content, column))], { timeout: 15_000 })
    .toEqual([this.remembered.practiceName]);
});

Given('the invoice table shows some rows', async function (this: CustomWorld) {
  await waitForInvoices(this);
  this.remembered.rowCount = await dataRows(this.billingPage.content).count();
});

Then('more invoice rows should load', async function (this: CustomWorld) {
  await expect
    .poll(() => dataRows(this.billingPage.content).count(), { timeout: 15_000 })
    .toBeGreaterThan(Number(this.remembered.rowCount));
});

When('I click the first invoice row', async function (this: CustomWorld) {
  await waitForInvoices(this);
  const firstRow = dataRows(this.billingPage.content).first();
  this.remembered.invoiceNo = lastLine(await firstRow.getByRole('cell').first().innerText());
  await firstRow.click();
  this.currentPage = this.billingDetailsPage;
});

Then('the page title should be the invoice number I clicked', async function (this: CustomWorld) {
  await expect(this.billingDetailsPage.content.getByRole('paragraph').first()).toHaveText(String(this.remembered.invoiceNo));
});
