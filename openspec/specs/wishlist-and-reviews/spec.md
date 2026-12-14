# wishlist-and-reviews Specification

## Purpose

Saving products for later, and reading and writing ratings and reviews of them.

## Requirements

### Requirement: Wishlist

The app SHALL let a signed-in person save and remove products and SHALL list saved products
with an add-to-cart action.

#### Scenario: Save a product

- **WHEN** the wishlist button is tapped on an unsaved product
- **THEN** it shows as saved at once and "Saved to wishlist" appears

#### Scenario: Server refuses

- **WHEN** saving or removing fails
- **THEN** the previous state comes back and the reason is shown

### Requirement: Product reviews

The app SHALL show a product's reviews and let a signed-in person add one review or edit their
own, with 1 to 5 stars and a comment of at most 1000 characters.

#### Scenario: Missing rating or comment

- **WHEN** a review is submitted without stars or text
- **THEN** it is not sent and the person is told what is missing

#### Scenario: Editing

- **WHEN** the person already reviewed the product
- **THEN** submitting updates that review

### Requirement: Reviews from purchases

The app SHALL offer purchased products for review from the account.

#### Scenario: Purchased twice

- **WHEN** a product appears in several orders
- **THEN** it is listed once
