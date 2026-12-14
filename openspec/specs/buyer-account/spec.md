# buyer-account Specification

## Purpose

A signed-in person's purchases, order tracking and account settings.

## Requirements

### Requirement: Purchase history

The app SHALL list orders newest first in pages, each with a link to track it.

#### Scenario: Track from history

- **WHEN** Track order is tapped
- **THEN** order tracking opens with that order number

### Requirement: Order tracking

The app SHALL look up an order by number for guests and members and show its items, statuses
and carrier tracking links.

#### Scenario: Unknown number

- **WHEN** no order matches
- **THEN** the person is told the order could not be found

### Requirement: Password and security questions

The app SHALL change the password after checking the current one, and SHALL save exactly three
answered security questions.

#### Scenario: Passwords differ

- **WHEN** the new password and confirmation differ
- **THEN** nothing is sent and the field is marked

### Requirement: Saved addresses and cards

The app SHALL list and remove saved addresses and cards.

#### Scenario: Removal

- **WHEN** a removal is confirmed
- **THEN** the item disappears from the list

### Requirement: Account type upgrade

The app SHALL let a buyer-only or seller-only account become both, then sign the person out to
apply the new roles.

#### Scenario: Upgrade accepted

- **WHEN** the person confirms the switch
- **THEN** they are asked to sign in again
