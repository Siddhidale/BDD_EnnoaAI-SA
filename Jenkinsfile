// Jenkins pipeline for the EnnoaAI Super Admin BDD suite (Playwright + Cucumber + TypeScript).
// Jenkins reads this file from the GitHub repo ("Pipeline script from SCM").
// The agent is Windows, so shell steps use `bat`.
//
// Secrets come from Jenkins Credentials, never from the repo:
//   ennoa-superadmin  Username with password -> SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD
//   ennoa-base-url    Secret text            -> BASE_URL
// @destructive scenarios are always excluded (see cucumber.js): CI never changes real data.

pipeline {
  agent any

  options {
    timeout(time: 30, unit: 'MINUTES')               // stop a stuck run
    disableConcurrentBuilds()                         // one run at a time: they share the QA account
    buildDiscarder(logRotator(numToKeepStr: '20'))    // keep the last 20 builds
    timestamps()                                      // time on every log line
  }

  parameters {
    string(name: 'TAGS', defaultValue: '',
           description: 'Cucumber tag expression, e.g. @smoke or @billing. Empty = the full safe suite. @destructive is always excluded.')
    choice(name: 'BROWSER', choices: ['chromium', 'firefox', 'webkit'],
           description: 'Browser to run the tests in')
  }

  environment {
    HEADLESS = 'true'          // Jenkins has no visible screen
    CI = 'true'
    // TAGS and BROWSER (the parameters above) are passed to the tests as environment variables too.
  }

  stages {
    stage('Install dependencies') {
      steps {
        bat 'node --version && npm --version'
        bat 'npm ci'           // exact versions from package-lock.json
      }
    }

    stage('Install browser') {
      steps {
        bat "npx playwright install ${params.BROWSER}"
      }
    }

    stage('Type check') {
      steps {
        bat 'npm run typecheck'
      }
    }

    stage('Run tests') {
      steps {
        withCredentials([
          usernamePassword(credentialsId: 'ennoa-superadmin',
                           usernameVariable: 'SUPERADMIN_EMAIL',
                           passwordVariable: 'SUPERADMIN_PASSWORD'),
          string(credentialsId: 'ennoa-base-url', variable: 'BASE_URL'),
        ]) {
          // Failing tests mark the build UNSTABLE (yellow), not FAILED (red), so a red build
          // always means the pipeline itself broke (install, type errors, Jenkins problems).
          catchError(buildResult: 'UNSTABLE', stageResult: 'FAILURE') {
            bat 'npm test'
          }
        }
      }
    }
  }

  post {
    always {
      // Keep the reports with the build: Build page -> "Build Artifacts".
      archiveArtifacts artifacts: 'reports/**/*', allowEmptyArchive: true, fingerprint: false
    }
  }
}
