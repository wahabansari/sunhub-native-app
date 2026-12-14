# content-and-requests Specification

## Purpose

Help, company and legal pages, media, and forms that send a request to Sunhub.

## Requirements

### Requirement: Explore and help hub

The app SHALL group links to discovery, service requests, help, company and legal pages.

#### Scenario: Opening a legal page

- **WHEN** a legal page is chosen
- **THEN** its text opens inside the app

#### Scenario: Unknown page

- **WHEN** a page name does not exist
- **THEN** the screen says "Page not found"

### Requirement: FAQ, events and videos

The app SHALL show published FAQs with search, active events with a registration link, and
videos by category with search.

#### Scenario: No upcoming events

- **WHEN** there are no active events
- **THEN** the screen says "No upcoming events"

### Requirement: Request forms

The app SHALL validate and send contact, custom order, RV solar quote and advertising forms,
for guests and members.

#### Scenario: Missing contact details

- **WHEN** name, email or a 10-digit phone number is missing or invalid
- **THEN** the form is not sent and the problem is shown

#### Scenario: Custom order without products

- **WHEN** a custom order has no product or a quantity below 1
- **THEN** it is not sent

### Requirement: Open custom orders

The app SHALL list active, in-progress and completed custom orders and search them by title.

#### Scenario: Search

- **WHEN** a title term is entered
- **THEN** matching custom orders are listed

### Requirement: Price calculator

The app SHALL calculate price per panel, system size and total from wattage, price per watt and
number of panels.

#### Scenario: Incomplete input

- **WHEN** any value is missing or not above zero
- **THEN** no result is shown
