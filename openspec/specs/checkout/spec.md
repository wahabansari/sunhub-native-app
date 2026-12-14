# checkout Specification

## Purpose

Pricing and placing an order by card, as a guest or with a saved profile, on one screen.

## Requirements

### Requirement: Shipping choice and totals

The app SHALL require a shipping choice for every item, fetch FedEx rates for a US address when
FedEx is chosen, and show server-calculated tax, shipping and total.

#### Scenario: One shipping option

- **WHEN** an item offers only one option
- **THEN** it is chosen automatically

#### Scenario: No FedEx rate

- **WHEN** no rate is available for the address
- **THEN** the person is told and cannot place the order

### Requirement: Guest and saved checkout

Guests SHALL enter contact, shipping and card details. Signed-in people SHALL pick a saved
address and card or add new ones.

#### Scenario: Incomplete guest form

- **WHEN** required fields are invalid
- **THEN** they are highlighted and no order is sent

### Requirement: Card data

The app MUST send only a Stripe card token and card summary to Sunhub, never the card number.

#### Scenario: Stripe unavailable

- **WHEN** the runtime or configuration has no card entry
- **THEN** the person is told card payments are not available

### Requirement: Price confirmation before ordering

The app MUST fetch a fresh total before placing an order and MUST NOT charge when it differs
from the total shown.

#### Scenario: Total changed

- **WHEN** the fresh total differs
- **THEN** the person is asked to review it and tap Place order again

### Requirement: No double charge

The app MUST place at most one order per tap and MUST warn when it cannot tell whether an order
went through.

#### Scenario: Connection lost while ordering

- **WHEN** the order request times out and the cart still has items
- **THEN** the person is told to check their email before trying again

### Requirement: Order confirmation

The app SHALL show a confirmation with the amounts and links to continue shopping or track the
order.

#### Scenario: Order placed

- **WHEN** the order is accepted
- **THEN** the confirmation replaces the checkout screen
