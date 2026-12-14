# user-feedback Specification

## Purpose

How the app reports results, asks for confirmation and shows loading, empty and failed states.

## Requirements

### Requirement: Toast messages

The app SHALL report action results with a toast above the bottom button bar: white for
success, red for errors and blue for information. A success toast MAY carry one action.

#### Scenario: Item added

- **WHEN** an item is added to the cart
- **THEN** "Added to cart" appears with a "View cart" action

#### Scenario: Action failed

- **WHEN** an action fails
- **THEN** a red toast shows the safe error message and stays longer than a success toast

### Requirement: Confirmation before destructive steps

The app SHALL ask before destructive steps such as signing out, clearing the cart or removing
a saved address or card.

#### Scenario: Clear cart

- **WHEN** the person taps Clear cart
- **THEN** the app asks "Remove every item?" before removing anything

### Requirement: Loading, empty and error states

Every list and detail screen SHALL show a loading placeholder, an empty message and a failure
message with a way to try again.

#### Scenario: Failed list

- **WHEN** a screen's data cannot be loaded
- **THEN** it shows the reason and a "Try again" action
