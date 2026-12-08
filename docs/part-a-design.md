# Lumen Keep: The Last Lantern

## BTH012 Assignment 2 - Part A Design

### 1. Game concept and gameplay

Lumen Keep is a compact keyboard-controlled campaign played across three 7 by 7 graphical maps. The player is the final lantern bearer in an abandoned keep. Their goal is to clear the Ruined Court, Moonlit Cloister and Ember Vault by recovering three local light shards in each region, surviving shadow hazards, and reaching each portal. A portal opens only after its three local shards have been collected; the third portal wins the game.

The welcome screen introduces the objective and controls. Starting the game creates the first `World` and a fresh `Player`, then shows the map, status information, area progress, controls and current narrative message. Arrow keys or WASD move one tile at a time. F toggles fullscreen. Touch buttons offer equivalent movement. Walls reject movement without advancing the turn. Entering an item tile collects it once. Entering an active hazard tile removes one light point and disables that hazard. Reaching zero light loses the game. A completed portal advances to the next region, restores light and resets the local shard counter; the final portal wins. Restart creates a new campaign.

Visual feedback includes a pulsing portal, floating shard glow, drifting hazards, a breathing player lantern, a damage shake and screen/result transitions. All presentation is defined in external CSS. The map is accessible as a semantic grid with labels for its contents.

### 2. Planned architecture

| Class | Main responsibility | Key methods (parameters -> return) |
| --- | --- | --- |
| `Game` | Own game state, turns and win/loss rules. | `start() -> void`; `move(direction: string) -> boolean`; `resolveLocation(location: Location) -> void`; `subscribe(listener: Function) -> Function`; `getState() -> object` |
| `World` | Own and expose the map and its locations. | `createLumenKeep() -> World`; `key(x: number, y: number) -> string`; `get(x: number, y: number) -> Location/null`; `canEnter(x: number, y: number) -> boolean`; `*[Symbol.iterator]() -> Iterator<Location>` |
| `Location` | Represent one map tile and its content. | `placeItem(item: Item) -> Location`; `placeHazard(hazard: Hazard) -> Location`; `removeItem() -> Item/null` |
| `Item` | Represent a collectible with an injected action. | `collect(player: Player) -> boolean` |
| `Hazard` | Represent one single-use damaging obstacle. | `trigger(player: Player) -> number` |
| `Player` | Store coordinates, light health and shard count. | `moveTo(x: number, y: number) -> void`; `takeDamage(amount: number) -> number`; `collectShard() -> number`; `isAlive -> boolean` |
| `DomRenderer` | Translate state into semantic DOM screens. | `render(state: object, handlers: object) -> void`; `renderWelcome(handlers: object) -> void`; `renderGame(state: object, handlers: object) -> void`; `createBoard(state: object) -> HTMLElement` |
| `GameController` | Connect keyboard/fullscreen APIs to game actions. | `mount() -> void`; `unmount() -> void`; `toggleFullscreen() -> Promise<void>` |

### 3. Language features and data flow

- ES6 modules keep every class independently importable and testable.
- `World` implements a generator through `*[Symbol.iterator]()` so the renderer can iterate locations without depending on map storage.
- Arrow functions preserve controller context in event handlers and create item/touch actions.
- `Game.subscribe()` returns a closure that removes exactly the listener captured by that call.
- Web API dependencies are injected into `DomRenderer` and `GameController`, allowing document, elements and fullscreen methods to be mocked in Node tests.
- Model classes do not access the DOM. Rendering depends on a read-only state snapshot and handler functions; the renderer retains the game screen and updates only changed cells and values.

### 4. Planned test files

1. `Item.test.js` - item data, one-time collection and injected collection action.
2. `Hazard.test.js` - damage, deactivation and protection from duplicate triggers.
3. `Player.test.js` - initial state, movement, shards, health floor and alive state.
4. `Location.test.js` - defaults, item placement/removal and hazard placement.
5. `World.test.js` - dimensions, generator iteration, three unique layouts, connectivity, safe objective routes and map content.
6. `Game.test.js` - start, listener closure, blocked movement, collection, hazards, area transitions, final win and portal lock.
7. `DomRenderer.test.js` - welcome DOM, 49 map tiles, touch closures and absence of inline styles.
8. `GameController.test.js` - keyboard mapping, subscription lifecycle and mocked Fullscreen API.

### 5. Planned test specifications (no assertions)

```js
describe('Item', () => {
  it('stores its descriptive data')
  it('applies its collection action only once')
})

describe('Hazard', () => {
  it('damages a player when first triggered')
  it('cannot trigger twice')
})

describe('Player', () => {
  it('starts at the entrance with full health')
  it('moves to a new coordinate')
  it('collects shards and never drops health below zero')
})

describe('Location', () => {
  it('represents a passable floor by default')
  it('places and removes an item')
  it('places a hazard')
})

describe('World', () => {
  it('creates the complete seven by seven keep')
  it('uses a generator to iterate locations in map order')
  it('rejects walls and out-of-bounds coordinates')
  it('places three shards, three hazards, and one portal')
  it('provides three distinct campaign areas')
  it('keeps every passable tile reachable in each area')
  it('offers safe routes to every objective in each area')
})

describe('Game', () => {
  it('starts in the welcome state and creates a fresh session')
  it('uses a closure to unsubscribe state listeners')
  it('rejects blocked movement without spending a turn')
  it('collects an item and removes it from the location')
  it('ends the game when a hazard extinguishes the player')
  it('wins only at the portal with all shards')
  it('keeps an under-equipped player in the game at the portal')
  it('advances to a fresh area before allowing the final win')
})

describe('DomRenderer', () => {
  it('renders a welcome screen wired to the start handler')
  it('renders all 49 map cells from the World iterator')
  it('wires touch movement buttons through a closure')
  it('uses semantic classes instead of inline styles')
})

describe('GameController', () => {
  it('mounts the renderer and subscribes to game state')
  it('maps Arrow and WASD keys to movement')
  it('toggles the mocked Fullscreen API')
  it('removes listeners and unsubscribes when unmounted')
})
```

### 6. Gameplay loop

1. Render the welcome screen.
2. Start a new campaign: construct area one and the player and publish initial state.
3. Wait for keyboard or touch input.
4. Convert input to a direction and ask `Game` to move.
5. Reject walls/bounds, or update player coordinates and turn count.
6. Resolve item, hazard and portal rules; advance the area or finish the campaign when appropriate.
7. Publish state and update the retained semantic map/status DOM without replacing focused controls.
8. If won or lost, show the result and restart action; otherwise return to step 3.

### 7. Definition of done

The project is complete when the welcome/map/result flow works with keyboard and touch, fullscreen can be toggled, all visual styling is external CSS, at least three CSS animations are visible, all required classes and language features are present, Vitest covers model and mocked DOM/Web API behavior, ESLint reports no errors or warnings, and the tested static site deploys through GitHub Actions to GitHub Pages.
