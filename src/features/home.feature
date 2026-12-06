Feature: Search and compare products from the home page

  As a user
  I want to search for products from the home page
  So that I can find the products I am looking for

@Test-102 @smoke @regression
Scenario Outline: Search for product and compare products
  Given user is on the shopping home page
  When user searches for "<product>" products
  Then verify that "<product>" products are displayed
  And verify that the list of products should be more than 15
  When user selects the <position1>th product to compare
  Then verify that Compare button should be enabled
  And verify that product is displayed to compare
  When user selects the <position2>th product to compare
  Then verify that product is displayed to compare
  Examples:
    | product | position1 | position2 |
    | mobile  | 10        | 11        |