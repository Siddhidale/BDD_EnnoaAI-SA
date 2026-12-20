import { DataTable, Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { columnValues, dataRows, lastLine } from '../utils/table';
import { CustomWorld } from '../support/world';
import { listOf } from './common.steps';

async function openFirstPractice(world: CustomWorld): Promise<void> {
  const list = world.practiceListPage;
  await list.waitForTable();
  await dataRows(list.content).first().click();
  const details = world.practiceDetailsPage;
  // Wait until the details have loaded (normal and blocked practices have different panels)
  await expect(details.label('Subscription Status').or(details.label('Blocked Accounts Details'))).toBeVisible();
  world.currentPage = details;
}

Then('I should see the tabs with counts:', async function (this: CustomWorld, table: DataTable) {
  // Each tab shows its count once its data has loaded, so open each tab in turn.
  for (const name of listOf(table)) {
    const tab = this.practiceListPage.tab(name);
    await tab.click();
    await expect(tab, `tab "${name}" with a count`).toHaveAccessibleName(new RegExp(`^${name} \\(\\d+\\)$`));
  }
});

Then('the practice filter should offer {string}', async function (this: CustomWorld, options: string) {
  await this.practiceListPage.filter.click();
  await expect(this.page.getByRole('option')).toHaveText(options.split(',').map((o) => o.trim()));
  await this.page.keyboard.press('Escape');
});

Then('I should not see the practice filter', async function (this: CustomWorld) {
  await this.practiceListPage.waitForTable();
  await expect(this.practiceListPage.filter).toHaveCount(0);
});

When('I set the practice filter to {string}', async function (this: CustomWorld, option: string) {
  await this.practiceListPage.selectFilter(option);
  await this.practiceListPage.waitForTable();
});

Then('the practice filter should show {string}', async function (this: CustomWorld, option: string) {
  await expect(this.practiceListPage.filter).toHaveText(option);
});

Then('each row should have an {string} button', async function (this: CustomWorld, name: string) {
  await this.practiceListPage.waitForTable();
  const rows = dataRows(this.practiceListPage.content);
  const count = await rows.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) await expect(rows.nth(i).getByRole('button', { name, exact: true })).toBeVisible();
});

When('I search for the name of the first practice in the list', async function (this: CustomWorld) {
  const list = this.practiceListPage;
  await list.waitForTable();
  const name = await list.practiceName(dataRows(list.content).first());
  this.remembered.practiceName = name;
  await list.searchBox.fill(name);
  await expect(dataRows(list.content).first()).toContainText(name);
  await list.waitForTable();
});

Then('every row should contain the searched practice name', async function (this: CustomWorld) {
  const names = await columnValues(this.practiceListPage.content, 'Practice Name');
  expect(names.length).toBeGreaterThan(0);
  for (const name of names) expect(name.toLowerCase()).toContain(String(this.remembered.practiceName).toLowerCase());
});

When('I type a {int}-character practice name in the {string} box', async function (this: CustomWorld, length: number, _name: string) {
  const box = this.practiceListPage.searchBox;
  await box.click();
  await box.pressSequentially('A'.repeat(length));
});

Then('the practice table should finish loading', async function (this: CustomWorld) {
  await expect(this.practiceListPage.loadingRow).toHaveCount(0, { timeout: 15_000 });
});

When('I open the first practice in the list', async function (this: CustomWorld) {
  await openFirstPractice(this);
});

When('I open the first practice on the {string} tab', async function (this: CustomWorld, tab: string) {
  await this.practiceListPage.tab(tab).click();
  await openFirstPractice(this);
});

// ---------- Destructive (Block / Unblock): need TEST_PRACTICE_NAME in .env ----------

Given('I open the test practice on the {string} tab', async function (this: CustomWorld, tab: string) {
  const name = process.env.TEST_PRACTICE_NAME;
  if (!name) return 'skipped';
  const list = this.practiceListPage;
  await list.tab(tab).click();
  await list.searchBox.fill(name);
  await list.waitForTable();
  await dataRows(list.content).filter({ hasText: name }).first().click();
  this.currentPage = this.practiceDetailsPage;
});

When('I click {string} for the test practice', async function (this: CustomWorld, button: string) {
  const name = process.env.TEST_PRACTICE_NAME;
  if (!name) return 'skipped';
  this.assertSafeToClick(button);
  const list = this.practiceListPage;
  await list.waitForTable();
  const row = dataRows(list.content).filter({ hasText: name }).first();
  expect(lastLine(await row.getByRole('cell').first().innerText())).toBe(name);
  await row.getByRole('button', { name: button, exact: true }).click();
});
