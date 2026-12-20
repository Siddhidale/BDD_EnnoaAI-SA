import { Locator } from '@playwright/test';

/**
 * Helpers for the portal's data tables (Practice, Billing, Corporate requests, Coupons).
 * Columns are found by header text, so the tests survive columns being reordered.
 */

/** Header texts of the first table inside `scope`. */
export async function headers(scope: Locator): Promise<string[]> {
  return (await scope.getByRole('columnheader').allInnerTexts()).map((h) => h.trim());
}

/** Data rows (the header row excluded). */
export function dataRows(scope: Locator): Locator {
  return scope.getByRole('rowgroup').last().getByRole('row');
}

/** The text of every cell in a column. Multi-line cells (initials badge + name) keep only the last line. */
export async function columnValues(scope: Locator, header: string): Promise<string[]> {
  const all = await headers(scope);
  const index = all.indexOf(header);
  if (index < 0) throw new Error(`Column "${header}" not found. Columns: ${all.join(', ')}`);
  const cells = await dataRows(scope).locator(`td:nth-child(${index + 1})`).allInnerTexts();
  return cells.map(lastLine);
}

/** "DC\nDowntown Clinic" -> "Downtown Clinic" */
export function lastLine(text: string): string {
  return text.split('\n').pop()!.trim();
}

/** True when the table shows its one-cell empty or loading row instead of data. */
export async function isEmpty(scope: Locator): Promise<boolean> {
  const rows = dataRows(scope);
  return (await rows.count()) === 1 && (await rows.first().getByRole('cell').count()) === 1;
}
