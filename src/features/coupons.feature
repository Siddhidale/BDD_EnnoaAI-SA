@regression @settings @subscription @coupons
Feature: Settings - Subscription Management - Coupons
  As a Super Admin
  I want to create, share and deactivate coupons
  So that practices can get discounts

  # Coupons created by tests use the prefix AUTO + timestamp (uppercase letters and digits, max 20).
  # Creating a coupon makes a real Stripe coupon that can only be deactivated, never deleted,
  # so it is @destructive until the user decides otherwise. Share sends real emails.
  # Validation scenarios never click Create Coupon.

  Background:
    Given I am signed in as a Super Admin
    And I am on the "Subscription Management" page
    And I open the "Coupons" tab

  @smoke
  Scenario: Coupons table and controls
    Then the coupon status filter should offer:
      | Active      |
      | Deactivated |
    And I should see the "Create New Coupon" button
    And the table should show the columns "Name, Discount, Type, Code, Valid User, Usage, Valid Date, Status, Actions"

  Scenario: An active coupon's actions are Share and Deactivate
    When I open the actions menu of the first coupon
    Then the actions menu should show:
      | Share      |
      | Deactivate |

  Rule: Create New Coupon - form and validation

    Background:
      Given I click the "Create New Coupon" button

    Scenario: Create New Coupon dialog defaults
      Then I should see the dialog text "Coupons can be used to discount invoices or subscriptions."
      And the "Free" option should be selected
      And the "Percentage Discount" option should be selected
      And I should see the "Create Coupon" button

    Scenario: Fixed Amount Discount shows the Discount Amount field
      When I choose the "Paid" option
      And I choose the "Fixed Amount Discount" option
      Then I should see the "Discount Amount" field

    Scenario: Duration and Quantity options
      Then the Duration select should offer:
        | Once               |
        | Repeating in Month |
        | Repeating in Year  |
        | Forever            |
      And the Quantity select should offer 1 to 12

    Scenario Outline: Required field messages - <field>
      When I enter "" in the "<field>" field
      Then I should see the validation message "<message>"

      Examples:
        | field       | message                 |
        | Coupon Name | Coupon name is required |
        | Coupon Code | Coupon code is required |

    Scenario Outline: Coupon Code is cleaned as you type - <case>
      When I enter "<typed>" in the "Coupon Code" field
      Then the "Coupon Code" field should contain "<kept>"

      Examples:
        | case            | typed    | kept    |
        | made uppercase  | auto123  | AUTO123 |
        | symbols removed | AUTO-123 | AUTO123 |

    Scenario: Coupon Code longer than 20 characters
      When I enter "AUTO12345678901234567" in the "Coupon Code" field
      Then I should see the validation message "Coupon code cannot exceed 20 characters."

    Scenario: Discount percentage above 100 is capped
      When I enter "101" in the "Discount Percentage" field
      Then the "Discount Percentage" field should contain "100"

    @needs-confirmation
    Scenario Outline: Messages shown only when Create Coupon is clicked - <case>
      # On QA these messages don't appear while typing. Checking them means clicking Create Coupon
      # with an invalid form, which should be blocked but would create a real coupon if it isn't.
      When I enter "<value>" in the "<field>" field
      And I click the "Create Coupon" button
      Then I should see the validation message "<message>"

      Examples:
        | case            | field                 | value | message                         |
        | users empty     | Valid Number of Users |       | Number of users is required     |
        | users zero      | Valid Number of Users | 0     | At least 1 user is required     |
        | users decimal   | Valid Number of Users | 1.5   | Must be a whole number          |
        | percent empty   | Discount Percentage   |       | Discount percentage is required |
        | percent zero    | Discount Percentage   | 0     | Must be at least 1              |

  Rule: Create, share and deactivate (change real data)

    @destructive
    Scenario: Create a free coupon
      When I create a coupon with:
        | Coupon Name           | AUTO Free Coupon |
        | Coupon Code           | AUTO<timestamp>  |
        | Coupon Type           | Free             |
        | Duration              | Once             |
        | Valid Number of Users | 1                |
        | Valid Date            | today            |
      Then I should see the toast "Coupon created successfully"

    @destructive
    Scenario: Share a coupon by email
      Given I open the actions menu of the first coupon
      When I choose "Share" in the actions menu
      Then I should see the text "Share this coupon with others to offer exclusive discounts."
      And the "Send" button should be disabled
      When I add the email "auto.share@example.com"
      And I click the "Send" button
      Then I should see the toast "Coupon shared successfully"

    @destructive
    Scenario: Deactivate an AUTO test coupon
      Given there is an active AUTO test coupon
      When I open the actions menu of that coupon
      And I choose "Deactivate" in the actions menu
      Then I should see the text "Are you sure you want to deactivate this coupon? This action cannot be undone."
      When I confirm with the "Deactivate" button
      Then I should see the toast "Coupon deactivated successfully"
