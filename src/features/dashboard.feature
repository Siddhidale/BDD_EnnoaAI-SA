@regression @dashboard
Feature: Dashboard
  As a Super Admin
  I want a platform-wide summary
  So that I can see how practices, patients, revenue and subscriptions are doing

  Background:
    Given I am signed in as a Super Admin
    And I am on the Dashboard

  @smoke
  Scenario: Top navigation is visible
    Then I should see the navigation links:
      | Dashboard           |
      | Practice Management |
      | Billing Management  |
    And I should see the user avatar
    And I should see the Settings gear icon

  Scenario: The Settings gear opens Change Password
    When I click the Settings gear icon
    Then I should be on the "Change Password" page

  @smoke
  Scenario: Overview Analysis shows its four cards
    Then the dashboard should show the cards with values:
      | Total Practices                  |
      | Total Patients                   |
      | Total Revenue                    |
      | Total Analysis Reports Generated |
    And I should not see the text "Failed to load overview"

  Scenario: Overview Analysis filter options
    Then the "Overview Analysis" filter should offer:
      | All Time |
      | Monthly  |
      | Yearly   |

  Scenario Outline: Overview Analysis period filter - <period>
    When I set the "Overview Analysis" filter to "<period>"
    Then the dashboard should show the cards with values:
      | Total Practices                  |
      | Total Patients                   |
      | Total Revenue                    |
      | Total Analysis Reports Generated |

    Examples:
      | period   |
      | All Time |
      | Monthly  |
      | Yearly   |

  Scenario: Monthly filter starts on January
    When I set the "Overview Analysis" filter to "Monthly"
    Then the "Overview Analysis" month selector should show "January"

  Scenario: Staff designation section
    Then I should see the "Total Dental / Surgical Assistant" title with a count
    And each designation card should show "Compared to last year"

  Scenario: Current Subscription Plans Overview shows its counts
    Then the "Current Subscription Plans Overview" section should show the cards with values:
      | Account Nearing Expiration |
      | Cancelled Accounts         |
      | No. of Corporate Plan      |
      | No. of Core Plan           |
    And I should not see the text "Failed to load subscription overview"

  Scenario Outline: Chart is displayed with its filters - <chart>
    Then the "<chart>" chart should have a practice selector set to "All Practices"
    And the "<chart>" chart should have a period filter set to "All Time"

    Examples:
      | chart                            |
      | Revenue Graph                    |
      | Total Analysis Reports Generated |
      | Patient Graph                    |

  Scenario: Patient chart shows both series
    Then the "Patient Graph" chart should show the series:
      | Normal Patient            |
      | Elevated Advisory Patient |
