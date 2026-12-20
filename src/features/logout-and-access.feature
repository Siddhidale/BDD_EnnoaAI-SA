@regression @access
Feature: Logout and access rules
  As a Super Admin
  I want my session to be protected
  So that nobody can use the portal without signing in

  Rule: Logout

    Scenario: Logout popup can be cancelled
      Given I am signed in as a Super Admin
      And I am on the "Change Password" page
      When I click "Logout" in the Settings menu
      Then I should see the text "Logout ?"
      And I should see the text "Are you sure you want to logout ?"
      When I click the "Cancel" button
      Then I should be on the "Change Password" page

    # These sign in fresh (not with the shared saved session), so logging out can't affect other scenarios.
    @smoke @fresh-login
    Scenario: Logout returns to Sign In
      Given I am signed in with a fresh Super Admin login
      When I log out
      Then I should be on the Sign In page

    @fresh-login
    Scenario: Pages are protected again after logout
      Given I am signed in with a fresh Super Admin login
      And I log out
      When I open the "Dashboard" page address directly
      Then I should be on the Sign In page

  Rule: Signed-out users can reach only Sign In, Forgot Password and Reset Password

    Scenario Outline: Protected page redirects to Sign In - <page>
      When I open the "<page>" page address directly
      Then I should be on the Sign In page

      Examples:
        | page                    |
        | Dashboard               |
        | Practice Management     |
        | Billing Management      |
        | Change Password         |
        | Subscription Management |
        | Share Platform Link     |
        | Set Password            |

    Scenario Outline: Public page is reachable without signing in - <page>
      When I open the "<page>" page address directly
      Then I should be on the "<page>" page

      Examples:
        | page            |
        | Forgot Password |
        | Reset Password  |

  Rule: Signed-in users

    Background:
      Given I am signed in as a Super Admin

    Scenario: An unknown address goes to the Dashboard
      When I open the address "/auto-unknown-page"
      Then I should be on the "Dashboard" page

    Scenario Outline: A public page goes to the Dashboard when already signed in - <page>
      When I open the "<page>" page address directly
      Then I should be on the "Dashboard" page

      Examples:
        | page            |
        | Sign In         |
        | Forgot Password |
