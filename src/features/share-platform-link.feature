@regression @settings @share-link
Feature: Settings - Share Platform Link
  As a Super Admin
  I want to copy the platform link
  So that I can invite practices to join EnnoaAI

  Background:
    Given I am signed in as a Super Admin
    And I am on the "Share Platform Link" page

  Scenario: Share Platform Link page content
    Then I should see the text "Invite others to explore and join the platform easily."
    And I should see the text "Copy this platform link to share with your contacts."
    And I should see the text "Anyone with a link can access"
    And I should see the "Copy Link" button

  @smoke
  Scenario: Copy Link puts the Practice Admin portal address on the clipboard
    # On QA it copies https://qa-app.ennoa.ai (override with PRACTICE_ADMIN_URL). Chromium only:
    # other browsers don't allow tests to read the clipboard.
    When I click the "Copy Link" button
    Then I should see the toast "Link Copied!"
    And the clipboard should contain the Practice Admin portal address
