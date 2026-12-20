// `npm test` runs this: Cucumber first, then the HTML report, ALWAYS (even when tests fail),
// and finally exits with Cucumber's exit code so Jenkins still sees failures.
// Any arguments are passed to Cucumber, e.g. `npm test -- src/features/signin.feature`.
import { spawnSync } from 'child_process';
import fs from 'fs';

// Start clean: old results would otherwise mix into this run's report.
for (const dir of ['reports/json', 'reports/html-report', 'reports/playwright-traces', 'reports/videos']) {
  fs.rmSync(dir, { recursive: true, force: true });
}

const run = (args) => spawnSync(process.execPath, args, { stdio: 'inherit' }).status ?? 1;

const testExitCode = run(['node_modules/@cucumber/cucumber/bin/cucumber.js', ...process.argv.slice(2)]);
run(['scripts/generate-report.mjs']);
process.exit(testExitCode);
