@regression @settings @subscription @corporate-requests
Feature: Settings - Subscription Management - Corporate Plan Requests
  As a Super Admin
  I want to review corporate plan requests and send payment links
  So that large practices can subscribe to a Corporate Plan

  # Create & Send and Resend send REAL emails and Stripe links: @destructive.
  # Validation scenarios never click Create & Send Payment Link.

  Background:
    Given I am signed in as a Super Admin
    And I am on the "Subscription Management" page
    And I open the "Corporate Plan Requests" tab

  @smoke
  Scenario: Corporate Plan Requests table and controls
    Then I should see the "Search by Admin name" field
    And I should see the "Create New Payment Link" button
    And the table should show the columns "Admin Name, Requested Locations, Requested on, Plan Price (In $), Payment Status, Action"

  Scenario: Payment status filter options
    Then the payment status filter should offer:
      | All Payment Status |
      | Pending            |
      | Expired            |
      | Successful         |
      | Failed             |
      | Quoted             |

  Scenario Outline: Filter requests by payment status - <status>
    When I set the payment status filter to "<status>"
    Then every row should show "<status>" in the "Payment Status" column, or the message "No corporate plan requests found"

    Examples:
      | status     |
      | Pending    |
      | Expired    |
      | Successful |
      | Failed     |
      | Quoted     |

  Scenario: Search by admin name
    When I search for the admin name of the first request
    Then every row should show that admin name in the "Admin Name" column

  @needs-confirmation
  Scenario: Search with no match
    # Message text not seen on QA yet: confirm it.
    When I type "AUTONOMATCHZZZ" in the "Search by Admin name" box
    Then I should see the message "No corporate plan requests found"

  @destructive @needs-pending-request
  Scenario: Resend a payment link
    Given there is a request with a "Resend Link" action
    When I click "Resend Link" on that request
    Then I should see the text "Resend Payment Link?"
    When I confirm with the "Resend Link" button
    Then I should see the toast "Payment link resent successfully."

  Rule: Create New Payment Link

    Background:
      Given I click the "Create New Payment Link" button

    @smoke
    Scenario: Create New Payment Link page
      Then I should be on the "Create New Payment Link" page
      And I should see the text "Enter the details to generate and send Payment Link."
      And I should see the "Search User / Email Address" field
      And the "Number of Locations" field should contain "20"
      And the "Create & Send Payment Link" button should be disabled

    Scenario: The breadcrumb goes back to Corporate Plan Requests
      When I click the "Corporate Plan Requests" button
      Then the "Corporate Plan Requests" tab should be selected

    Scenario: Searching for a user with no pending request
      When I type "AUTONOMATCHZZZ" in the "Search User / Email Address" box
      Then I should see the message "No pending users found"

    Scenario: Number of Locations below 20
      When I type "19" in the "Number of Locations" box
      Then I should see the validation message "Minimum 20 locations required"
      When I leave the "Number of Locations" field
      Then the "Number of Locations" field should contain "20"

    Scenario: The locations "minus" button is disabled at the minimum
      Then the locations minus button should be disabled

    Scenario Outline: Plan Price validation - <case>
      When I enter "<price>" in the "Plan Price" field
      Then I should see the validation message "<message>"
      And the "Create & Send Payment Link" button should be disabled

      Examples:
        | case          | price | message                                       |
        | empty         |       | Plan price is required                        |
        | zero          | 0     | Enter a valid plan price between 0 and 9,999. |
        | above maximum | 10000 | Enter a valid plan price between 0 and 9,999. |

    @needs-pending-request
    Scenario: Create & Send is enabled when all fields are valid
      Given I select the first user with a pending corporate request
      When I enter "499.99" in the "Plan Price" field
      Then the "Create & Send Payment Link" button should be enabled

    @destructive @needs-pending-request
    Scenario: Create and send a payment link
      Given I select the first user with a pending corporate request
      When I enter "499.99" in the "Plan Price" field
      And I click the "Create & Send Payment Link" button
      Then I should see the text "The payment link has been generated and sent to the Practice email address."
