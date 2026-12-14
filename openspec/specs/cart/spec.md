# cart Specification

## Purpose

Collecting products to buy, for guests and signed-in people.

## Requirements

### Requirement: Cart for guests and accounts

The app SHALL keep a cart for guests under a random id stored on the device, and use the
account cart when signed in.

#### Scenario: Guest adds a product

- **WHEN** a guest adds a product
- **THEN** it stays in the guest cart across restarts

### Requirement: Guest cart merge

The app SHALL move guest cart items into the account cart after sign-in and MUST keep the guest
cart if any item fails to move.

#### Scenario: Same product in both

- **WHEN** both carts hold the product
- **THEN** the quantities are added, within stock limits

### Requirement: Quantity limits

The app MUST keep quantities at or above the minimum order quantity and at or below stock.

#### Scenario: Adding more than stock

- **WHEN** the requested total exceeds stock
- **THEN** the cart holds the available stock

### Requirement: Cart editing

The app SHALL change quantities, remove one item or clear the cart, updating the screen at once
and restoring it if the server refuses.

#### Scenario: Refused change

- **WHEN** the server rejects a change
- **THEN** the previous cart returns and the reason is shown

### Requirement: Out of stock items

The app MUST exclude out-of-stock items from the subtotal and MUST NOT let checkout continue
while they remain.

#### Scenario: Item sold out

- **WHEN** an item in the cart is out of stock
- **THEN** the person is asked to remove it to continue
