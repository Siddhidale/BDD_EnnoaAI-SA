@regression @signin
Feature: Super Admin Sign In
  As an EnnoaAI team member with the Super Admin role
  I want to sign in to the Super Admin portal
  So that I can manage practices, billing and subscriptions

  # Credentials never appear in feature files: steps that say "valid Super Admin
  # credentials" read them from .env (SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD).
  # The emails and passwords written below are dummy values for validation checks.

  Background:
    Given I am on the Sign In page

  @smoke
  Scenario: Sign In page shows all its elements
    Then I should see the text "Enter your login credentials to continue."
    And I should see the "Email" field
    And I should see the "Password" field
    And I should see the "Remember me" checkbox
    And I should see the "Forgot Password?" link
    And the "Sign In" button should be disabled

  @smoke
  Scenario: Super Admin signs in with valid credentials
    When I sign in with valid Super Admin credentials
    Then I should be on the Dashboard

  @needs-confirmation @lockout-risk
  Scenario: Sign in fails with a wrong password
    # The server's message appears in red; its exact text is not confirmed yet.
    # CAUTION: this uses the REAL Super Admin email. Confirm there's no account lockout
    # after failed attempts before running it regularly.
    When I sign in as the Super Admin with the password "Wrong@Pass123"
    Then I should see a sign-in error message
    And I should still be on the Sign In page

  Scenario: Sign in fails with an unregistered email
    # Text observed on QA (2026-12-20). Possible security bug: naming the email reveals which
    # accounts exist (user enumeration). If the devs change it to a generic message, update this.
    When I sign in with email "not.registered.auto@example.com" and password "Dummy@1234"
    Then I should see a sign-in error message
    And I should see the message "User not found by : not.registered.auto@example.com"
    And I should still be on the Sign In page

  @needs-test-account
  Scenario: A user without the Super Admin role is refused
    # Needs a non-Super-Admin account in .env (NON_SUPERADMIN_EMAIL / NON_SUPERADMIN_PASSWORD).
    When I sign in with valid non-Super-Admin credentials
    Then I should see the message "Access denied. Super Admin privileges are required to access this application."
    And I should still be on the Sign In page

  Scenario Outline: Field validation message - <case>
    When I enter "<email>" in the "Email" field
    And I enter "<password>" in the "Password" field
    Then I should see the validation message "<message>"
    And the "Sign In" button should be disabled

    Examples:
      | case                 | email                 | password   | message                            |
      | email empty          |                       | Dummy@1234 | Email is required                  |
      | email without @      | superadmin.example    | Dummy@1234 | Please enter a valid email address |
      | email without domain | superadmin@           | Dummy@1234 | Please enter a valid email address |
      | password empty       | auto.user@example.com |            | Password is required               |

  Scenario Outline: Sign In stays disabled until the form is valid - <case>
    When I enter "<email>" in the "Email" field
    And I enter "<password>" in the "Password" field
    Then the "Sign In" button should be <state>

    Examples:
      | case          | email                 | password   | state    |
      | both empty    |                       |            | disabled |
      | only email    | auto.user@example.com |            | disabled |
      | only password |                       | Dummy@1234 | disabled |
      | invalid email | auto.user@            | Dummy@1234 | disabled |
      | both valid    | auto.user@example.com | Dummy@1234 | enabled  |

  Scenario: Eye icon shows and hides the password
    When I enter "Dummy@1234" in the "Password" field
    Then the "Password" field should hide its text
    When I click the eye icon of the "Password" field
    Then the "Password" field should show its text
    When I click the eye icon of the "Password" field
    Then the "Password" field should hide its text

  @fresh-login
  Scenario: Remember me keeps the email for the next visit
    When I tick the "Remember me" checkbox
    And I sign in with valid Super Admin credentials
    And I log out
    Then the "Email" field should contain the Super Admin email
