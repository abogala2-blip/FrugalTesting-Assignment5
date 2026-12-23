
# Cryptographic Replay Testing and Hash-Chain API Chaining

## Project Overview
This project implements a local transaction API to evaluate
cryptographic authentication, stateful nonces and replay protection.

## Technologies
- Node.js
- Express.js
- Axios
- Node Crypto
- Playwright Test

## Implementation
- Dynamic transaction ID extraction from response headers.
- Server-generated nonce, salt and timestamp.
- HMAC-SHA512 authentication.
- SHA256 transaction hash chaining.
- Duplicate request replay targeting a 150 ms interval.
- HTTP 409 replay rejection validation.
- Verification that the account balance changes only once.

## Execution

From the Q2 directory, start the server:

    node server.js

From the main project directory, execute:

    npx playwright test Q2-API-Replay-Testing/replay.spec.js --workers=1

## Expected Results
- Transaction creation returns HTTP 201.
- Authenticated update returns HTTP 200.
- Duplicate request returns HTTP 409.
- Account balance remains 4500 after replay.
- Transaction hash integrity is preserved.

## AI Assistance
ChatGPT assisted with cryptographic architecture,
API implementation and automated assertions.

## Limitations
The application uses in-memory storage and a demonstration
secret. Replay timing targets 150 ms with a 5 ms tolerance
because Node.js is not a real-time execution environment.
