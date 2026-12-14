# api-access Specification

## Purpose

How the app talks to the Sunhub main and broker APIs: errors, timeouts, retries, privacy of
logs and expired sessions.

## Requirements

### Requirement: Safe error messages

The app SHALL turn every failed request into a message that is safe to show, and MUST NOT show
raw server payloads or server messages from 5xx replies.

#### Scenario: Server failure

- **WHEN** a request returns a 5xx status
- **THEN** the person sees that the server is unavailable and to try again later

#### Scenario: No connection

- **WHEN** the server cannot be reached
- **THEN** the person is told to check the connection and try again

#### Scenario: Validation rejection

- **WHEN** the server refuses a request with a 4xx status and field messages
- **THEN** the app can show those messages next to the form

### Requirement: Refusals inside successful replies

The app MUST treat a reply whose body reports failure, such as `status: 0`, as a refusal for
actions that change data or sign a person in.

#### Scenario: Refused action with HTTP 200

- **WHEN** an action returns HTTP 200 with a failure status
- **THEN** the action is reported as failed, not as done

### Requirement: Request timeout

The app SHALL cancel a request that exceeds the configured timeout.

#### Scenario: Slow server

- **WHEN** no reply arrives within the timeout
- **THEN** the person sees that the request took too long

### Requirement: Read retries

The app SHALL retry a failed read once for network or server errors, up to three times with
growing delays when rate limited, and not at all for other 4xx replies.

#### Scenario: Rate limited

- **WHEN** a list request returns 429
- **THEN** the app waits and tries again before showing an error

#### Scenario: Not found

- **WHEN** a read returns 404
- **THEN** the app does not retry

### Requirement: Private logs

The app MUST NOT log tokens, request bodies or query strings.

#### Scenario: Request logging

- **WHEN** a request is logged
- **THEN** only the method, path without query, and status appear

### Requirement: Expired session detection

The app SHALL treat a 401 reply to a signed-in request as an expired session, sign the person
out locally and tell them.

#### Scenario: Token no longer valid

- **WHEN** a signed-in request returns 401
- **THEN** the stored session is cleared and the "Session expired" prompt appears
