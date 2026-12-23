
# Closed Shadow DOM and Accessibility Tree Pathfinding

## Project Overview
This project demonstrates resilient automation of nested
open and closed Shadow DOM components with dynamically
generated class names.

## Technologies
- JavaScript
- HTML5
- Web Components
- Playwright
- Chrome DevTools Protocol

## Implementation
- Randomized component class names.
- Nested open and closed Shadow DOM boundaries.
- Authorized pre-initialization shadow root capture.
- Recursive shadow root traversal.
- Accessibility tree extraction through Chromium CDP.
- Semantic role-based target selection.
- Coordinate-based interaction.
- Accessibility-focused system prompt.

## Execution

From the main project directory, execute:

    npx playwright test Q3-Shadow-DOM/shadow.spec.js --headed --workers=1

## Expected Results
- Nested shadow roots are successfully traversed.
- Randomized class names do not affect target resolution.
- Accessibility-based target identification succeeds.
- Authorization status changes after interaction.

## AI Assistance
ChatGPT assisted with Shadow DOM instrumentation,
accessibility-based automation and prompt architecture.

## Limitations
Closed shadow root capture requires authorized instrumentation
before component initialization. The CDP implementation
is Chromium-specific.
