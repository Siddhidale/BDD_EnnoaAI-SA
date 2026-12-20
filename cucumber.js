// Cucumber configuration: where the feature files and step code are, how to load
// TypeScript, which scenarios to run and where to write reports.
// Pick scenarios with the TAGS env variable, for example:
//   $env:TAGS="@signin and not @needs-confirmation"; npx cucumber-js
// Default run: everything that is safe AND expected to pass.
//  @destructive            changes real data / sends emails       (only via -p destructive)
//  @needs-confirmation     text/behaviour not confirmed yet
//  @needs-test-account / @needs-pending-request   need extra accounts or data
//  @lockout-risk           uses a wrong password on the real account
// Setting TAGS replaces these exclusions (except @destructive), e.g. TAGS="@smoke".
const defaultTags = [
  'not @destructive',
  'not @needs-confirmation',
  'not @needs-test-account',
  'not @needs-pending-request',
  'not @lockout-risk',
].join(' and ');
const tags = process.env.TAGS ? `(${process.env.TAGS}) and not @destructive` : defaultTags;

// Cucumber ADDS command-line paths to the configured ones. So when a feature file (or file:line)
// is given on the command line, use only that; otherwise run every feature.
const cliGivesPaths = process.argv.some((arg) => /\.feature(:\d+)*$/.test(arg));
const paths = cliGivesPaths ? [] : ['src/features/**/*.feature'];

module.exports = {
  default: {
    paths,
    // ts-node lets Cucumber load our .ts files directly (no separate build step)
    requireModule: ['ts-node/register'],
    require: ['src/support/**/*.ts', 'src/steps/**/*.ts'],
    // @destructive is ALWAYS excluded here. It runs only through the "destructive" profile below.
    tags,
    // Reports: Cucumber's own HTML report, plus JSON that `npm run report` turns into
    // reports/html-report/index.html. Failed scenarios also get a Playwright trace (see hooks.ts).
    format: [
      'progress-bar',
      'html:reports/cucumber-report.html',
      'json:reports/json/cucumber-report.json',
    ],
  },
  // Only on purpose, and only after the user has agreed: npx cucumber-js -p destructive
  destructive: {
    paths,
    requireModule: ['ts-node/register'],
    require: ['src/support/**/*.ts', 'src/steps/**/*.ts'],
    tags: process.env.TAGS ? `(${process.env.TAGS}) and @destructive` : '@destructive',
    format: ['progress-bar', 'html:reports/cucumber-report-destructive.html'],
  },
};
