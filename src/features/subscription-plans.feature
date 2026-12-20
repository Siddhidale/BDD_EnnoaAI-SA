@regression @settings @subscription @plans
Feature: Settings - Subscription Management - Plans
  As a Super Admin
  I want to review and edit subscription plan prices
  So that plan pricing stays correct

  # Plan prices are linked to Stripe. Validation scenarios never click Save Changes.
  # The real price edit is @destructive, and an After hook ALWAYS restores the original prices.
  # QA has one "Core Plan" priced per location, and Edit Plan has two fields
  # (First Location Price, Additional Locations Price).

  Background:
    Given I am signed in as a Super Admin
    And I am on the "Subscription Management" page

  @smoke
  Scenario: Subscription Management shows its three tabs
    Then I should see the text "Manage and oversee all subscription plans and Coupons"
    And I should see the tabs:
      | Plans                   |
      | Corporate Plan Requests |
      | Coupons                 |

  Scenario Outline: The selected tab survives a page refresh - <tab>
    When I open the "<tab>" tab
    And I refresh the page
    Then the "<tab>" tab should be selected

    Examples:
      | tab                     |
      | Plans                   |
      | Corporate Plan Requests |
      | Coupons                 |

  @smoke
  Scenario: The plan card shows its details
    Then I should see the text "Core Plan"
    And I should see the labels:
      | First Location            |
      | Additional Locations      |
      | Smart Features in the plan |
    And each plan card should show a price and an "Edit Plan" button
    And I should see the text "Disclaimer : If you are updating the subscription plan price, please ensure that the revised price is also updated in the Stripe Customer Portal. This is necessary to ensure existing customers see the updated pricing details while upgrading subscription."

  Scenario: Edit Plan dialog shows the current prices
    When I click "Edit Plan" on the first plan
    Then I should see the dialog text "Update subscription details easily."
    And the "First Location Price" field should show the plan's first location price
    And the "Additional Locations Price" field should show the plan's additional locations price
    And the "Save Changes" button should be disabled

  Scenario: Edit Plan dialog closes with Cancel
    Given I click "Edit Plan" on the first plan
    When I click the "Cancel" button
    Then the dialog should be closed

  Scenario Outline: Edit Plan price validation - <case>
    Given I click "Edit Plan" on the first plan
    When I enter "<price>" in the "First Location Price" field
    Then I should see the validation message "<message>"
    And the "Save Changes" button should be disabled

    Examples:
      | case           | price  | message                                       |
      | empty          |        | Price is required                             |
      | zero           | 0      | Enter a valid plan price between 0 and 9,999. |
      | above maximum  | 10000  | Enter a valid plan price between 0 and 9,999. |
      | three decimals | 12.345 | Enter a valid plan price between 0 and 9,999. |
      | leading zeros  | 0099   | Enter a valid plan price between 0 and 9,999. |
      | letters        | abc    | Price is required                             |

  Scenario: A minus sign is removed from the price
    Given I click "Edit Plan" on the first plan
    When I enter "-5" in the "First Location Price" field
    Then the "First Location Price" field should contain "5"

  Scenario: Save Changes is enabled only after a valid change
    Given I click "Edit Plan" on the first plan
    When I enter the plan's current first location price in the "First Location Price" field
    Then the "Save Changes" button should be disabled
    When I enter a different valid price in the "First Location Price" field
    Then the "Save Changes" button should be enabled

  @destructive @restore-plan-price
  Scenario: Update a plan price (restored afterwards)
    # The @restore-plan-price After hook puts the original prices back, even if this scenario fails.
    Given I remember the current prices of the first plan
    When I click "Edit Plan" on the first plan
    And I enter a different valid price in the "First Location Price" field
    And I click the "Save Changes" button
    Then I should see the toast "Plan updated successfully"
