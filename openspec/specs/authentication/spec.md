# authentication Specification

## Purpose

Signing in, registering, recovering a password, keeping a session and deciding what guests may
do.

## Requirements

### Requirement: Email sign-in

The app SHALL sign a person in with email and password, only when the profile is active, and
then take them back to the page they asked for, or home.

#### Scenario: Successful sign-in

- **WHEN** valid credentials are submitted
- **THEN** a "Signed in successfully" message appears and the requested page or home opens

#### Scenario: Wrong credentials

- **WHEN** the server refuses the credentials
- **THEN** a red message says to check the email and password

#### Scenario: Unverified email

- **WHEN** the account's email is not verified
- **THEN** an informational message offers to resend the verification email

#### Scenario: Missing fields

- **WHEN** email or password is empty or the email is malformed
- **THEN** field errors are shown and nothing is sent

### Requirement: Registration

The app SHALL register a buyer or seller after validating name, email, US phone number,
matching passwords and accepted terms.

#### Scenario: Account created

- **WHEN** a valid form is submitted
- **THEN** the person is told a verification link was sent and is offered the login page

#### Scenario: Terms not accepted

- **WHEN** the terms box is unchecked
- **THEN** registration is blocked with a message

### Requirement: Password recovery

The app SHALL send a reset email and SHALL accept a new password with a Sunhub reset link,
opened or pasted. Links from other hosts MUST be refused.

#### Scenario: Reset request

- **WHEN** a valid email is submitted
- **THEN** the message does not reveal whether an account exists

#### Scenario: Foreign link

- **WHEN** a pasted link is not a Sunhub or app link
- **THEN** it is refused

### Requirement: Session persistence

The app MUST store only the access token and roles, in the device secure store, and MUST reload
the profile when restoring a session.

#### Scenario: Stored session rejected

- **WHEN** the profile reload returns 401 or the profile is inactive
- **THEN** the session is cleared and the person is a guest

### Requirement: Sign-out

The app SHALL ask for confirmation before signing out and MUST clear the local session even if
the server call fails.

#### Scenario: Confirmed sign-out

- **WHEN** the person confirms "Sign out?"
- **THEN** the session is cleared and home opens

### Requirement: Guest sign-in prompt

The app SHALL show a "Sign in to continue" sheet, not an error, when a guest uses wishlist,
chat or offers, reviews or saved stores.

#### Scenario: Guest saves a product

- **WHEN** a guest taps the wishlist button
- **THEN** the sheet offers Sign in, Create account and Maybe later

### Requirement: Protected account pages

The app SHALL redirect guests from account pages to login and back, and SHALL explain when a
page needs a buyer or a seller account.

#### Scenario: Guest opens purchases

- **WHEN** a guest opens an account page
- **THEN** login opens and returns to that page after sign-in

#### Scenario: Buyer opens a seller page

- **WHEN** an account without the seller role opens a seller page
- **THEN** it shows "Seller account needed"
