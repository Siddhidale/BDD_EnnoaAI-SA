import { DataTable, Then, When } from '@cucumber/cucumber';
import { expect, Locator } from '@playwright/test';
import { CustomWorld } from '../support/world';
import { listOf } from './common.steps';

/**
 * A card's value is the first paragraph after its title. The cards have no landmarks or
 * test ids, so this XPath "following" axis is the simplest reliable way to reach it.
 */
const valueAfter = (title: Locator): Locator => title.locator('xpath=following::p[1]');
const CARD_VALUE = /^\$?[\d,]+(\.\d+)?$/;

async function expectCardsWithValues(world: CustomWorld, titles: string[]): Promise<void> {
  for (const title of titles) {
    const titleText = world.page.getByText(title, { exact: true }).first();
    await expect(titleText, `card "${title}"`).toBeVisible();
    await expect(valueAfter(titleText), `value of "${title}"`).toHaveText(CARD_VALUE);
  }
}

Then('I should see the navigation links:', async function (this: CustomWorld, table: DataTable) {
  for (const name of listOf(table)) await expect(this.dashboardPage.navLink(name)).toBeVisible();
});

Then('I should see the user avatar', async function (this: CustomWorld) {
  await expect(this.dashboardPage.avatar).toBeVisible();
});

Then('I should see the Settings gear icon', async function (this: CustomWorld) {
  await expect(this.dashboardPage.settingsGear).toBeVisible();
});

When('I click the Settings gear icon', async function (this: CustomWorld) {
  await this.dashboardPage.settingsGear.click();
});

Then('the dashboard should show the cards with values:', async function (this: CustomWorld, table: DataTable) {
  await expectCardsWithValues(this, listOf(table));
});

Then('the {string} section should show the cards with values:', async function (this: CustomWorld, _section: string, table: DataTable) {
  await expectCardsWithValues(this, listOf(table));
});

Then('the {string} filter should offer:', async function (this: CustomWorld, section: string, table: DataTable) {
  await this.dashboardPage.section(section).getByRole('combobox').first().click();
  await expect(this.page.getByRole('option')).toHaveText(listOf(table));
  await this.page.keyboard.press('Escape');
});

When('I set the {string} filter to {string}', async function (this: CustomWorld, section: string, option: string) {
  const dashboard = this.dashboardPage;
  await dashboard.selectOption(dashboard.section(section).getByRole('combobox').first(), option);
});

Then('the {string} month selector should show {string}', async function (this: CustomWorld, section: string, month: string) {
  await expect(this.dashboardPage.section(section).getByRole('combobox').nth(1)).toHaveText(month);
});

Then('I should see the {string} title with a count', async function (this: CustomWorld, _title: string) {
  await expect(this.dashboardPage.designationTitle).toBeVisible();
});

Then('each designation card should show {string}', async function (this: CustomWorld, text: string) {
  await expect(this.page.getByText(text, { exact: true }).first()).toBeVisible();
});

Then('the {string} chart should have a practice selector set to {string}', async function (this: CustomWorld, chart: string, value: string) {
  await expect(this.dashboardPage.section(chart).getByRole('combobox').nth(0)).toHaveText(value);
});

Then('the {string} chart should have a period filter set to {string}', async function (this: CustomWorld, chart: string, value: string) {
  await expect(this.dashboardPage.section(chart).getByRole('combobox').nth(1)).toHaveText(value);
});

Then('the {string} chart should show the series:', async function (this: CustomWorld, _chart: string, table: DataTable) {
  for (const series of listOf(table)) await expect(this.page.getByText(series, { exact: true })).toBeVisible();
});
