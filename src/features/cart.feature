Feature: Add product to cart, view cart, compare prices and remove the item

  As a user
  I want to select the product and add it to the cart, 
  then view the cart page and compare prices after changing quantity and removing the item

@Test-103 @regression @e2e
Scenario Outline: Compare cart prices after changing quantity
  Given user is on the shopping home page
  When user searches for "<product>" products
  Then store the current price of the <position>th product
  When user opens the <position>th product
  Then verify that the selected product is displayed
  When user adds the product to the cart
  Then verify that the product is added to the cart
  When user opens the cart
  Then verify the total price with current price of the product on the product page
  When user adds one more quantity
  Then verify the total quantity to be 2
  When user removes the selected product
  Then verify that the cart is empty
  When user clicks on Login button
  Then verify that user is redirected to login page
  Examples:
    | product | position |
    | mobile  | 10       |