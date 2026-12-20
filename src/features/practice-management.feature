@regression @practice-management
Feature: Practice Management
  As a Super Admin
  I want to find, review, block and unblock practices
  So that I can oversee every practice on the platform

  Background:
    Given I am signed in as a Super Admin
    And I am on the "Practice Management" page

  Rule: Practice list

    @smoke
    Scenario: Practice list shows three tabs with counts
      Then I should see the tabs with counts:
        | Active Practices     |
        | Deactivated Accounts |
        | Blocked Practices    |

    Scenario Outline: Table columns on the <tab> tab
      When I open the "<tab>" tab
      Then the table should show the columns "<columns>"

      Examples:
        | tab                  | columns                                                                                                                  |
        | Active Practices     | Practice Name, Email Address, Practice Contact, Practice Admin Name, Subscription Type, Valid Date                       |
        | Deactivated Accounts | Practice Name, Email Address, Practice Contact, Practice Admin Name, Subscription Type, Valid Date, Cancelled On         |
        | Blocked Practices    | Practice Name, Email Address, Practice Contact, Practice Admin Name, Subscription Type, Valid Date, Blocked On, Actions  |

    Scenario Outline: Filter options on the <tab> tab
      When I open the "<tab>" tab
      Then the practice filter should offer "<options>"

      Examples:
        | tab                  | options                                                                |
        | Active Practices     | All Subscription Type, Monthly Subscription, Yearly Subscription       |
        | Deactivated Accounts | Cancelled Subscriptions, Expired Subscriptions, Inactive Subscriptions |

    Scenario: Blocked tab has no filter and an Unblock button per row
      When I open the "Blocked Practices" tab
      Then I should not see the practice filter
      And each row should have an "Unblock" button

    Scenario: Filter active practices by subscription type
      When I set the practice filter to "Monthly Subscription"
      Then every row should show "Monthly" in the "Subscription Type" column

    Scenario: Search by an existing practice name
      When I search for the name of the first practice in the list
      Then every row should contain the searched practice name

    Scenario: Search with no match
      When I type "AUTONOMATCHZZZ" in the "Search by Practice Name" box
      Then I should see the message "No practices found"

    Scenario: Disallowed characters are removed from the search
      When I type "Smile@Dental!" in the "Search by Practice Name" box
      Then the "Search by Practice Name" box should contain "SmileDental"
      And I should see the message "Only letters (A–Z, a–z), numbers (0–9), and special characters (&, #, ., -) are allowed. Maximum 100 characters."

    Scenario: Allowed special characters and spaces are kept
      When I type "A&B #1. Dental-Care" in the "Search by Practice Name" box
      Then the "Search by Practice Name" box should contain "A&B #1. Dental-Care"

    Scenario: A search of only numbers shows a message
      When I type "12345" in the "Search by Practice Name" box
      Then I should see the message "Search cannot contain only numbers"

    Scenario: A search of only numbers is not applied
      When I type "12345" in the "Search by Practice Name" box
      Then the practice table should finish loading

    Scenario: Search is limited to 100 characters
      When I type a 101-character practice name in the "Search by Practice Name" box
      Then the "Search by Practice Name" box should contain 100 characters

    Scenario: Going back from a practice keeps the tab and filter
      Given I open the "Deactivated Accounts" tab
      And I set the practice filter to "Expired Subscriptions"
      When I open the first practice in the list
      And I click the back arrow
      Then the practice filter should show "Expired Subscriptions"

  Rule: Practice Details

    @smoke
    Scenario: Practice Details shows the practice information
      When I open the first practice on the "Active Practices" tab
      Then I should see the "Practice Details" button
      And I should see the "Location Details" button
      And I should see the labels:
        | Practice Details       |
        | Full Name              |
        | Email Address          |
        | Primary Contact Number |
        | Website                |
        | Onboarding Date        |
        | Subscription Type      |
        | Valid Date             |
        | Subscription Status    |
        | Practice Overview      |
        | Total Practice Admin   |
        | Total Professional     |
        | Total Patient          |
        | Practice Admin Details |
        | Designation            |

    Scenario: Location Details shows each location
      Given I open the first practice on the "Active Practices" tab
      When I click the "Location Details" button
      Then I should see the labels:
        | Location Contact Number |
        | No. of Professional     |

    Scenario: Block button is shown for an active practice
      When I open the first practice on the "Active Practices" tab
      Then I should see the "Block" button

    Scenario: Block button is hidden for a cancelled practice
      Given I open the "Deactivated Accounts" tab
      And I set the practice filter to "Cancelled Subscriptions"
      When I open the first practice in the list
      Then I should not see the "Block" button

    Scenario: Blocked practice shows the Blocked Accounts Details panel
      When I open the first practice on the "Blocked Practices" tab
      Then I should see the labels:
        | Blocked Accounts Details |
        | Practice Name            |
        | Email Address            |
        | Practice Contact         |
        | Practice Admin Name      |
        | Subscription Type        |
        | Valid Date               |
        | Blocked On               |
        | Reason for block         |
      And I should see the "Unblock" button
      And I should not see the "Practice Details" button

    @needs-confirmation
    Scenario: Block popup can be cancelled
      # Ask before running: it clicks the real Block button (a confirmation popup should appear first).
      Given I open the first practice on the "Active Practices" tab
      When I click the "Block" button
      Then I should see the text "Are you sure you want to block this practice? This action cannot be undone."
      When I click the "Cancel" button
      Then I should see the "Block" button

  Rule: Block and Unblock (change real data)

    @destructive @needs-test-account
    Scenario: Block a practice
      # Uses a dedicated test practice (TEST_PRACTICE_NAME in .env), never a real customer's practice.
      Given I open the test practice on the "Active Practices" tab
      When I click the "Block" button
      And I enter "AUTO test block" in the "Reason for block" field
      And I confirm with the "Block" button
      Then I should see a toast
      And I should be on the "Practice Management" page

    @destructive @needs-test-account
    Scenario: Unblock a practice from the Blocked tab
      Given I open the "Blocked Practices" tab
      When I click "Unblock" for the test practice
      Then I should see the text "Are you sure you want to unblock this practice?"
      When I confirm with the "Unblock" button
      Then I should see a toast
