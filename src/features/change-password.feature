@regression @settings @change-password
Feature: Settings - Change Password
  As a Super Admin
  I want to change my password
  So that I can keep my account secure

  # Validation scenarios never click Change Password, so they are safe on the main account.
  # A real password change is @destructive and uses a SEPARATE test account from .env,
  # never the main SUPERADMIN account, and changes the password back afterwards.

  Background:
    Given I am signed in as a Super Admin
    And I am on the "Change Password" page

  @smoke
  Scenario: Change Password page shows its fields
    Then I should see the text "Update your password to keep your account secure."
    And I should see the "Old Password" field
    And I should see the "New Password" field
    And I should see the "Confirm New Password" field
    And the "Change Password" button should be disabled

  Scenario: Settings menu items
    Then the Settings menu should show:
      | Change Password         |
      | Subscription Management |
      | Share Platform Link     |
      | Logout                  |

  Scenario Outline: Change Password validation - <case>
    When I enter "<old>" in the "Old Password" field
    And I enter "<new>" in the "New Password" field
    And I enter "<confirm>" in the "Confirm New Password" field
    Then I should see the validation message "<message>"
    And the "Change Password" button should be disabled

    Examples:
      | case             | old        | new        | confirm    | message                                                                                                      |
      | old empty        |            | Dummy@1234 | Dummy@1234 | Old password is required                                                                                     |
      | too short        | Dummy@0000 | Du@1       | Du@1       | Password must be 8–64 characters and include uppercase, lowercase, number, special character, and no spaces. |
      | no uppercase     | Dummy@0000 | dummy@1234 | dummy@1234 | Password must be 8–64 characters and include uppercase, lowercase, number, special character, and no spaces. |
      | no lowercase     | Dummy@0000 | DUMMY@1234 | DUMMY@1234 | Password must be 8–64 characters and include uppercase, lowercase, number, special character, and no spaces. |
      | no number        | Dummy@0000 | Dummy@abcd | Dummy@abcd | Password must be 8–64 characters and include uppercase, lowercase, number, special character, and no spaces. |
      | no special char  | Dummy@0000 | Dummy12345 | Dummy12345 | Password must be 8–64 characters and include uppercase, lowercase, number, special character, and no spaces. |
      | confirm mismatch | Dummy@0000 | Dummy@1234 | Dummy@4321 | Password must match                                                                                          |
      | confirm empty    | Dummy@0000 | Dummy@1234 |            | Confirm password is required                                                                                 |

  @destructive @needs-test-account
  Scenario: Change the test account's password and change it back
    Given I am signed in as the change-password test account
    And I am on the "Change Password" page
    When I change the password to a new valid password
    Then I should see a toast
    And the Change Password form should be cleared
    And the password is changed back to the original afterwards
