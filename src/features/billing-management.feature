@regression @billing
Feature: Billing Management
  As a Super Admin
  I want to see paid invoices across all practices
  So that I can track revenue and review individual invoices

  Background:
    Given I am signed in as a Super Admin
    And I am on the "Billing Management" page

  @smoke
  Scenario: Billing page shows total revenue and the invoice table
    Then the total revenue should be shown as "Total Revenue: $x.xx"
    And the table should show the columns "Invoice No, Practice Name, Admin Name, Subscription Type, Purchased Date, Valid Date, Amount"

  Scenario: Filter invoices by practice
    When I choose the practice of the first invoice in the "Search by Practice Name" filter
    Then every row should show that practice in the "Practice Name" column

  Scenario: More invoices load on scroll
    Given the invoice table shows some rows
    When I scroll to the bottom of the page
    Then more invoice rows should load

  @smoke
  Scenario: Open an invoice's Billing Details
    When I click the first invoice row
    Then I should be on the "Billing Details" page
    And the page title should be the invoice number I clicked
    And I should see the labels:
      | Billing Details   |
      | Practice Name     |
      | Invoice Number    |
      | Admin Name        |
      | Subscription Type |
      | Amount            |
      | Purchased Date    |
      | Valid Date        |

  Scenario: Back arrow returns to the invoice list
    Given I click the first invoice row
    When I click the back arrow
    Then I should be on the "Billing Management" page
