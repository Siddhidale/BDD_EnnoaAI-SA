@regression @password-recovery
Feature: Forgot Password, Reset Password and Set Password
  As a Super Admin who has forgotten my password, or who is signing in for the first time
  I want to reset or set my password
  So that I can get into the portal securely

  # Forgot Password sends a REAL email to the registered Super Admin address(es),
  # so every scenario that sends a link is @destructive (excluded by default).
  # The Reset Password form opens without a token, so its validation rules are tested
  # without ever submitting.

  Rule: Forgot Password

    Scenario: Forgot Password page opened directly
      Given I open the "Forgot Password" page address directly
      Then I should see the text "Forgot Password?"
      # The app uses a curly apostrophe (we’ll).
      And I should see the text "Request a reset link and we’ll send it to your registered email."
      And I should see the "Send reset link" button

    @destructive
    Scenario: Clicking Forgot Password? sends a reset link
      Given I am on the Sign In page
      When I click the "Forgot Password?" button
      Then I should see the text "Reset link has been sent"
      And the "Resend Link" button should be disabled

  Rule: Reset Password

    Background:
      Given I open the "Reset Password" page address directly

    Scenario: Reset Password page shows its form
      Then I should see the text "Please provide your new password below"
      And I should see the "New Password" field
      And I should see the "Confirm New Password" field
      And the "Reset Password" button should be disabled

    @needs-confirmation
    Scenario: Submitting without a reset link shows the expired-link message
      # Not checked yet: needs a click on Reset Password with no token in the address.
      When I enter "Dummy@1234" in the "New Password" field
      And I enter "Dummy@1234" in the "Confirm New Password" field
      And I click the "Reset Password" button
      Then I should see the message "Reset link is invalid or expired. Please request a new password reset."

    Scenario Outline: Reset Password validation - <case>
      When I enter "<new>" in the "New Password" field
      And I enter "<confirm>" in the "Confirm New Password" field
      Then I should see the validation message "<message>"
      And the "Reset Password" button should be disabled

      Examples:
        | case             | new        | confirm    | message                                              |
        | new empty        |            | Dummy@1234 | Password is required                                 |
        | too short        | Du@1       | Du@1       | Password must be at least 8 characters long          |
        | no lowercase     | DUMMY@1234 | DUMMY@1234 | Password must contain at least one lowercase letter  |
        | no uppercase     | dummy@1234 | dummy@1234 | Password must contain at least one uppercase letter  |
        | no digit         | Dummy@abcd | Dummy@abcd | Password must contain at least one digit             |
        | no special char  | Dummy12345 | Dummy12345 | Password must contain at least one special character |
        | confirm mismatch | Dummy@1234 | Dummy@4321 | Passwords must match                                 |
        | confirm empty    | Dummy@1234 |            | Confirm Password is required                         |

  Rule: Set Password (first login)

    @needs-test-account @needs-confirmation
    Scenario Outline: Set Password validation - <case>
      # Only a brand-new Super Admin account reaches this screen (signed out, /set-password goes to Sign In).
      Given I am on the Set Password page as a first-time Super Admin
      When I enter "<new>" in the "New Password" field
      And I enter "<confirm>" in the "Confirm New Password" field
      Then I should see the validation message "<message>"

      Examples:
        | case             | new                                                                | confirm     | message                                     |
        | new empty        |                                                                    | Dummy@1234  | Password is required                        |
        | contains space   | Dummy @1234                                                        | Dummy @1234 | Password must not contain spaces            |
        | too short        | Du@1                                                               | Du@1        | Password must be at least 8 characters long |
        | too long (66)    | Dummy@123456789012345678901234567890123456789012345678901234567890 | Dummy@1234  | Password must be at most 64 characters long |
        | confirm mismatch | Dummy@1234                                                         | Dummy@4321  | Passwords must match                        |
        | confirm empty    | Dummy@1234                                                         |             | Confirm Password is required                |
