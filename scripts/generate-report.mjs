// Builds the HTML dashboard report from Cucumber's JSON output.
//   Input:  reports/json/cucumber-report.json  (written by every `npm test` run)
//   Output: reports/html-report/index.html
// Run it with `npm run report` (npm test runs it automatically through "posttest").
// It's an .mjs file because multiple-cucumber-html-reporter is an ES module only.
import fs from 'fs';
import os from 'os';
import { generate } from 'multiple-cucumber-html-reporter';

const jsonDir = 'reports/json';
if (!fs.existsSync(jsonDir) || fs.readdirSync(jsonDir).length === 0) {
  console.error(`No Cucumber JSON in ${jsonDir}: run "npm test" first.`);
  process.exit(1);
}

const browser = process.env.BROWSER ?? 'chromium';

await generate({
  jsonDir,
  reportPath: 'reports/html-report',
  pageTitle: 'EnnoaAI Super Admin - Test Report',
  reportName: 'EnnoaAI Super Admin Portal - Automation Report',
  displayDuration: true,
  displayReportTime: true,
  durationInMS: false,
  metadata: {
    browser: { name: browser, version: 'Playwright' },
    device: process.env.JENKINS_URL ? 'Jenkins agent' : 'Local machine',
    platform: { name: os.platform() === 'win32' ? 'windows' : os.platform(), version: os.release() },
  },
  customData: {
    title: 'Run info',
    data: [
      { label: 'Project', value: 'EnnoaAI Super Admin (BDD)' },
      { label: 'Environment', value: 'QA' },
      { label: 'Generated', value: new Date().toLocaleString() },
    ],
  },
});
console.log('HTML report: reports/html-report/index.html');
