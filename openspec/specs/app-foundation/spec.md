# app-foundation Specification

## Purpose

How the app starts, moves between screens and protects itself from bad configuration or
unexpected UI failures.

## Requirements

### Requirement: Branded launch

The app SHALL keep a splash screen visible until fonts are loaded and the first screen can be
shown.

#### Scenario: Normal launch

- **WHEN** the app is opened on the home screen
- **THEN** the animated splash stays until home reports it is ready, then fades away

#### Scenario: Link into another page

- **WHEN** the app is opened directly on a page other than home
- **THEN** the splash leaves without waiting for home

### Requirement: Screen transitions

The app SHALL animate navigation so that sign-in, registration, search and order confirmation
open over the current page, and other pages slide in from the right.

#### Scenario: Opening a product

- **WHEN** a person opens a product from a list
- **THEN** the product page slides in from the right

### Requirement: Public configuration is validated

The app MUST validate its `EXPO_PUBLIC_*` configuration at start and MUST fail with a clear
configuration error when a value is missing or malformed.

#### Scenario: Missing API address

- **WHEN** `EXPO_PUBLIC_API_BASE_URL` is empty
- **THEN** the app stops with a configuration error that names the variable

#### Scenario: Secret Stripe key supplied

- **WHEN** the configured Stripe key is not a publishable key
- **THEN** the app rejects the configuration

### Requirement: Crash fallback

The app SHALL show a fallback message instead of a blank screen when a screen throws while
rendering.

#### Scenario: Rendering error

- **WHEN** a screen fails to render
- **THEN** the person sees "Something went wrong." and is asked to restart the app
