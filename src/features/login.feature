Feature: Guest access from the login

@Test-101 @smoke @regression
Scenario: Dismiss the login form and continue as a guest
  Given user opens the shopping home page
  When user skips login
  Then user remains on the shopping home page
