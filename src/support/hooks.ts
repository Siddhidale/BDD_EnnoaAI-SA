import fs from 'fs';
import path from 'path';
import { After, AfterAll, Before, BeforeAll, ITestCaseHookParameter, Status } from '@cucumber/cucumber';
import { Browser, chromium, firefox, webkit } from '@playwright/test';
import { config } from '../config/env';
import { CustomWorld } from './world';

let browser: Browser;

/** Launch ONE browser for the whole run. Each scenario gets its own context (like a fresh incognito window). */
BeforeAll(async function () {
  browser = await { chromium, firefox, webkit }[config.browser].launch({ headless: config.headless });
});

AfterAll(async function () {
  await browser?.close();
});

Before(async function (this: CustomWorld, { pickle }: ITestCaseHookParameter) {
  const tags = pickle.tags.map((t) => t.name);
  this.browser = browser;
  this.allowDestructive = tags.includes('@destructive');
  // Video and a Playwright trace are recorded, and kept only if the scenario fails.
  // Scenarios that type real credentials (@signin, @fresh-login) are never recorded:
  // a trace stores every typed value.
  const typesCredentials = tags.includes('@signin') || tags.includes('@fresh-login');
  this.contextOptions = typesCredentials ? {} : { recordVideo: { dir: 'reports/videos' } };
  this.recordTrace = !typesCredentials;
  await this.openContext();
});

After(async function (this: CustomWorld, { pickle, result }: ITestCaseHookParameter) {
  const failed = result?.status === Status.FAILED;
  if (failed && this.page) {
    // Mask the login inputs so a typed email or password never appears in a report.
    const screenshot = await this.page.screenshot({
      fullPage: true,
      mask: [this.page.locator('input[name="username"], input[name="password"]')],
    });
    this.attach(screenshot, 'image/png');
  }
  if (this.recordTrace && this.context) {
    if (failed) {
      // Open with: npx playwright show-trace <file>  (or drag the file onto trace.playwright.dev)
      const safeName = pickle.name.replace(/[^a-z0-9]+/gi, '-').slice(0, 80);
      const tracePath = path.join('reports', 'playwright-traces', `${safeName}-${Date.now()}.zip`);
      await this.context.tracing.stop({ path: tracePath });
      this.attach(`Playwright trace: ${tracePath}\nOpen it with: npx playwright show-trace "${tracePath}"`, 'text/plain');
    } else {
      await this.context.tracing.stop();
    }
  }
  const video = this.page?.video();
  await this.context?.close();
  if (video) {
    const videoPath = await video.path();
    if (failed) this.attach(fs.readFileSync(videoPath), 'video/webm');
    fs.rmSync(videoPath, { force: true });
  }
});
