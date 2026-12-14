# trader-deals Specification

## Purpose

Browsing negotiable bulk deals from the broker and starting an offer on one.

## Requirements

### Requirement: Deal listing and filters

The app SHALL list deals in pages and filter them by availability, type, sub category, company
tier, state, incoterms, condition, compliance and brand, with wattage and color for panels and
sector for inverters.

#### Scenario: Filtering by state

- **WHEN** a state filter is applied
- **THEN** only deals in that state are listed

### Requirement: Price basis

The app MUST show panel prices per watt and every other deal price per unit.

#### Scenario: Battery deal

- **WHEN** a battery deal is shown in any list or detail
- **THEN** its price is labelled per unit, not per watt

### Requirement: Deal detail

The app SHALL show a deal's price, availability, minimum order quantity, location, terms,
estimate, specifications, payment terms and supporting documents.

#### Scenario: Deal gone

- **WHEN** the deal does not exist
- **THEN** the screen says "Deal not found"

### Requirement: Starting an offer

The app SHALL start a chat with Sunhub for a deal when a signed-in person chooses to make an
offer, reusing the existing chat when one was already started.

#### Scenario: Guest makes an offer

- **WHEN** a guest taps Make an offer
- **THEN** the sign-in sheet appears

#### Scenario: Inquiry already exists

- **WHEN** the server says an inquiry already exists
- **THEN** the existing chat opens

### Requirement: Exclusive deals

The app SHALL list exclusive deals by panels, inverters, batteries or other components.

#### Scenario: Switching type

- **WHEN** another type is chosen
- **THEN** the list shows that type's exclusive deals
