# Lumen Keep: The Last Lantern

An original keyboard-controlled web adventure created for BTH012 Assignment 2. Guide the last lantern bearer through three connected 7×7 regions, recover nine light shards, survive living shadows, and escape through the final portal.

**Play online:** <https://3573464121-boop.github.io/bth012-a2/>

## Run locally

```console
npm install
npm run dev
```

Open <http://localhost:4173>. Move with the arrow keys or WASD. Press `F` to enter or leave fullscreen. Touch controls are also available.

The campaign progresses through the Ruined Court, Moonlit Cloister, and Ember Vault. Each region has a distinct hand-authored layout and three shards; its portal opens only after all local shards are recovered.

## Quality checks

```console
npm run check
```

The project uses native JavaScript ES modules, HTML5 DOM APIs and CSS. No runtime framework is required.

The game view keeps a stable DOM while state changes, so keyboard/touch focus and long-running CSS animations remain uninterrupted. Only changed map cells and status values are updated.

## Structure

- `src/models/` contains `World`, `Location`, `Item`, `Hazard`, and `Player`.
- `src/Game.js` owns the game rules and state transitions.
- `src/ui/` contains DOM rendering and input control.
- `test/` contains unit and mocked Web API/DOM tests.
- `docs/` contains the Part A design and submission material.

## License

MIT
