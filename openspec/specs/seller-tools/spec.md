# seller-tools Specification

## Purpose

What a seller can see and manage from the phone. Creating, editing and duplicating products or
deals stays on the website.

## Requirements

### Requirement: Sales snapshot

The app SHALL show the seller's sales figures.

#### Scenario: No sales yet

- **WHEN** there is no sales data
- **THEN** the screen says numbers appear after the first sale

### Requirement: Listings and sold items

The app SHALL list the seller's products and sold items in pages, and activate or deactivate a
product.

#### Scenario: Deactivate

- **WHEN** a product is deactivated
- **THEN** "Product deactivated" appears and the list refreshes

### Requirement: Trader listings

The app SHALL list the seller's negotiable deals, search them, and activate or deactivate one.

#### Scenario: Deactivate a deal

- **WHEN** a deal is deactivated
- **THEN** "Deal deactivated" appears and the list refreshes

### Requirement: Business profile and payouts

The app SHALL save the business address and send the seller to Stripe to set up or open payouts.

#### Scenario: New payout account

- **WHEN** a business name and valid website are submitted
- **THEN** Stripe onboarding opens outside the app

#### Scenario: Invalid website

- **WHEN** the website is not valid
- **THEN** nothing is sent and an example is given

### Requirement: Fulfillment services

The app SHALL add, edit and remove fulfillment partners and their locations.

#### Scenario: Incomplete location

- **WHEN** a location lacks name, address, city, state or ZIP
- **THEN** the fields are marked and nothing is sent
