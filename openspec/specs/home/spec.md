# home Specification

## Purpose

The landing screen that introduces the marketplace and links to the main areas.

## Requirements

### Requirement: Home content

The home screen SHALL show search, a promo, quick actions, categories, featured, pickup,
buy-direct, recent and spotlight sections, brands, reviews, articles and help links.

#### Scenario: One section fails

- **WHEN** the data for one section cannot be loaded
- **THEN** that section offers a retry and the rest of the page still works

#### Scenario: No sponsored products

- **WHEN** there are no sponsored products for Buy direct
- **THEN** regular products are shown instead

#### Scenario: Blog unavailable

- **WHEN** the blog cannot be reached
- **THEN** bundled articles are shown

### Requirement: Local pickup by state

The home screen SHALL list states with active deals, most deals first, and show the deals of a
chosen state.

#### Scenario: Choosing a state

- **WHEN** a state is selected
- **THEN** that state's deals are shown with a link to all of them

### Requirement: Home shortcuts

The home screen SHALL open profile (or login for guests), cart, search, shop, deals,
calculator and brands from its shortcuts.

#### Scenario: Notifications

- **WHEN** the notifications button is tapped
- **THEN** the app says notifications are coming soon
