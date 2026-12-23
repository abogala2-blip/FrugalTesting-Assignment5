# Frugal Testing & BuildNexTech - Assignment 5

## AI-Native Software Engineer Intern Assessment

**Candidate:** Bogala Anantha Narasimha Reddy  
**University:** GITAM University  
**Roll Number:** 2023000200

## Project Overview

This repository demonstrates automated software testing, API security validation, asynchronous event handling, and advanced browser automation using Playwright and Node.js.

## Project Modules

### Q1 - Canvas Automation
- Dynamic canvas target detection
- WebSocket message interception
- Pixel-based element identification
- Automated mouse interactions
- Fibonacci retry strategy
- Invalid balance validation

### Q2 - API Replay Testing
- HMAC-SHA512 signature validation
- Nonce and timestamp verification
- Transaction hash-chain validation
- Replay attack prevention
- Duplicate balance mutation prevention
- Replay timing validation

### Q3 - Shadow DOM Automation
- Nested Shadow DOM traversal
- Open and closed shadow root handling
- Chrome DevTools Protocol integration
- Accessibility-based element identification
- Automated interaction and result validation

## Technology Stack

- JavaScript
- Node.js
- Express.js
- Playwright
- Chromium
- Axios
- WebSockets
- Chrome DevTools Protocol
- Git and GitHub

## Installation

Clone the repository:

    git clone https://github.com/abogala2-blip/FrugalTesting-Assignment5.git
    cd FrugalTesting-Assignment5
    npm ci
    npx playwright install chromium

## Running the Application

Start the Q1 server in a separate terminal:

    node Q1-Canvas-Automation/server.js

Start the Q2 server in another terminal:

    node Q2-API-Replay-Testing/server.js

Run the complete test suite:

    npx playwright test --workers=1 --reporter=list,html

View the HTML test report:

    npx playwright show-report

## AI-Assisted Development

ChatGPT was used to support implementation, debugging, test design, documentation, and troubleshooting. Test execution and validation were performed in the local development environment.

## Limitations

The projects use local simulated environments. Replay timing measurements may vary depending on operating system scheduling and system load.

## Author

Bogala Anantha Narasimha Reddy  
GITAM University

GitHub: https://github.com/abogala2-blip
