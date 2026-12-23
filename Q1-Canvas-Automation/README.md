
# Dynamic HTML5 Canvas State Drift and Race Interception

## Project Overview
This project demonstrates automated testing of a real-time
HTML5 Canvas trading simulator using Playwright and WebSockets.

## Technologies
- Node.js
- Express.js
- WebSocket
- Playwright
- HTML5 Canvas
- JavaScript

## Implementation
- Dynamic WebSocket message interception.
- Fibonacci-based network delays capped at 8000 ms.
- Pixel-based target detection using requestAnimationFrame.
- Coordinate-based hover, drag and click interactions.
- Bounded circuit-breaker recovery for moving targets.
- Corrupted mathematical balance injection.
- Structured exception handling and balance preservation.

## Execution

From the Q1 directory, start the server:

    node server.js

From the main project directory, execute:

    npx playwright test Q1-Canvas-Automation/automation.spec.js --headed --workers=1

## Expected Results
- Dynamic Canvas targets are detected without DOM locators.
- Interaction completes within the specified timing window.
- Invalid scientific notation balances are rejected.
- The previous valid balance remains unchanged.

## AI Assistance
ChatGPT assisted with architecture, implementation,
network interception and automation design.

## Limitations
Browser scheduling and operating system latency can affect
interaction timing. Actual execution logs must be reviewed
before reporting successful validation.
