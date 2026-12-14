# trader-chat Specification

## Purpose

Following bids and contracts and messaging Sunhub about them. This is the basic chat that
exists today; further chat features are deferred.

## Requirements

### Requirement: Offer lists

The app SHALL list a buyer's bids and purchases, and a seller's offers and contracts, newest
update first, with links to the chat and the deal.

#### Scenario: No bids yet

- **WHEN** a buyer has no bids
- **THEN** the screen explains that starting a chat on a negotiable deal adds one

### Requirement: Chat thread

The app SHALL show messages with Sunhub, refresh them every five seconds while the chat is
open, load earlier pages on request and mark incoming messages read.

#### Scenario: Sending a message

- **WHEN** a non-empty message is sent
- **THEN** it appears as pending until the server accepts it

#### Scenario: Leaving the chat

- **WHEN** the chat is no longer on screen
- **THEN** it stops refreshing

### Requirement: Text alerts

The app SHALL let a person turn SMS alerts for an offer on or off.

#### Scenario: Invalid mobile number

- **WHEN** alerts are enabled without a 10-digit mobile number
- **THEN** the setting is not saved and the reason is shown
