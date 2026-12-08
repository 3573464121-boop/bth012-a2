# Assignment 2 Part B - Walkthrough Plan

Target length: 12-15 minutes (required range: 10-20 minutes).

## 1. Introduction and goal (1 minute)

- Introduce **Lumen Keep: The Last Lantern**.
- State the objective: clear three regions by collecting three local shards in each, survive shadows and escape through the final portal.
- Show the public GitHub repository and GitHub Pages URL.

## 2. Gameplay demonstration (3 minutes)

- Start on the welcome screen and explain Arrow/WASD, touch and F fullscreen controls.
- Walk into a wall to show rejected movement.
- Collect one shard and point out status/message updates.
- Enter one hazard to show health loss and its single-use behavior.
- Visit the portal before collecting everything to show its locked message.
- Complete the first area to demonstrate the area transition, restored light and reset shard counter.
- Briefly show the Moonlit Cloister and Ember Vault layouts, then show the final win screen and restart.

## 3. Code structure (3 minutes)

- Show `index.html`, external `styles/main.css`, `src/main.js` and the ES6 imports.
- Explain the six required classes: `Game`, `World`, `Location`, `Item`, `Hazard`, `Player`.
- Show how `Game` owns rules while `DomRenderer` and `GameController` own browser interaction.
- Demonstrate that `DomRenderer` retains the game screen and updates only changed cells/status values, preserving focus and animation continuity.
- Point to the generator in `World`, arrow functions in handlers/actions and the unsubscribe closure in `Game.subscribe()`.
- Mention that presentation uses CSS classes rather than inline or injected styles.

## 4. Tests linked to implementation (3-4 minutes)

- Run `npm test` and show all test files passing.
- Pair `World.test.js` with the iterator and map creation code.
- Show the campaign tests that verify three unique layouts, map connectivity and hazard-free routes to every objective.
- Pair `Game.test.js` with movement, item, hazard and portal rules.
- Pair `DomRenderer.test.js` with `MockDocument`/`MockElement` and the 49-cell assertion.
- Pair `GameController.test.js` with Arrow/WASD and mocked Fullscreen API tests.
- Run `npm run lint` and show zero errors and warnings.

## 5. CSS and deployment (1-2 minutes)

- Show portal, shard, shadow, player, damage and result animations in `styles/main.css`.
- Show the responsive mobile layout and reduced-motion media query.
- Explain the GitHub Action: install, lint, test, build and deploy `dist` to Pages.

## 6. Challenges and reflection (2 minutes)

- Challenge: keeping game rules independent of the DOM while avoiding disruptive full-screen rebuilds. Solution: state snapshots, retained DOM references and targeted updates.
- Challenge: testing browser behavior in Node. Solution: focused hand-written DOM and Fullscreen API mocks.
- Learning: generators can hide collection storage; closures make unsubscribe behavior precise; clear class boundaries make both rendering and tests simpler.
- If improving the game later: add sound controls and saved campaign progress without changing core class responsibilities.

## Recording checklist

- Keep browser zoom readable and close unrelated tabs/windows.
- Speak while the relevant code or behavior is visible.
- Do not rush test explanations; connect each test to implementation.
- Confirm the final recording is between 10 and 20 minutes.
- Upload through Canvas Studio, then review audio and video before submission.
