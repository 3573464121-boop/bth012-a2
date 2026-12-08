import { Game } from '../src/Game.js'
import { Hazard } from '../src/models/Hazard.js'
import { Item } from '../src/models/Item.js'
import { Location } from '../src/models/Location.js'
import { World } from '../src/models/World.js'

const createSmallWorld = () => {
  const world = new World({ width: 2, height: 2 })
  world.locations.set('0,0', new Location({ x: 0, y: 0, type: 'portal' }))
  world.locations.set('1,0', new Location({ x: 1, y: 0, passable: false, type: 'wall' }))
  world.locations.set('0,1', new Location({ x: 0, y: 1 }))
  world.locations.set('1,1', new Location({ x: 1, y: 1 }))
  return world
}

describe('Game', () => {
  it('starts in the welcome state and creates a fresh session', () => {
    const game = new Game({ worldFactory: createSmallWorld, totalLevels: 1 })

    expect(game.status).toBe('welcome')
    game.start()

    expect(game.status).toBe('playing')
    expect(game.turn).toBe(0)
    expect(game.player).not.toBeNull()
  })

  it('uses a closure to unsubscribe state listeners', () => {
    const game = new Game({ worldFactory: createSmallWorld, totalLevels: 1 })
    const listener = vi.fn()
    const unsubscribe = game.subscribe(listener)

    game.start()
    unsubscribe()
    game.start()

    expect(listener).toHaveBeenCalledOnce()
  })

  it('rejects blocked movement without spending a turn', () => {
    const game = new Game({ worldFactory: createSmallWorld, totalLevels: 1 })
    game.start()
    game.player.moveTo(0, 0)

    expect(game.move('right')).toBe(false)
    expect(game.turn).toBe(0)
    expect(game.message).toContain('blocks')
  })

  it('collects an item and removes it from the location', () => {
    const world = createSmallWorld()
    const location = world.get(0, 1)
    location.placeItem(new Item({
      id: 'test-shard',
      name: 'Test Shard',
      description: 'Test light',
      onCollect: (player) => player.collectShard(),
    }))
    const game = new Game({ worldFactory: () => world, totalLevels: 1 })
    game.start()
    game.player.moveTo(0, 0)

    game.move('down')

    expect(game.player.shards).toBe(1)
    expect(location.item).toBeNull()
  })

  it('ends the game when a hazard extinguishes the player', () => {
    const world = createSmallWorld()
    world.get(0, 1).placeHazard(new Hazard({ id: 'fatal', damage: 3 }))
    const game = new Game({ worldFactory: () => world, totalLevels: 1 })
    game.start()
    game.player.moveTo(0, 0)

    game.move('down')

    expect(game.status).toBe('lost')
    expect(game.player.isAlive).toBe(false)
  })

  it('wins only when the player reaches the portal with all shards', () => {
    const game = new Game({ worldFactory: createSmallWorld, totalLevels: 1 })
    game.start()
    game.player.shards = 3
    game.player.moveTo(0, 1)

    game.move('up')

    expect(game.status).toBe('won')
    expect(game.message).toContain('portal awakens')
  })

  it('keeps an under-equipped player in the game at the portal', () => {
    const game = new Game({ worldFactory: createSmallWorld, totalLevels: 1 })
    game.start()
    game.player.shards = 1
    game.player.moveTo(0, 1)

    game.move('up')

    expect(game.status).toBe('playing')
    expect(game.message).toContain('2 more shards')
  })

  it('advances to a fresh area before allowing the final win', () => {
    const worldFactory = vi.fn(() => createSmallWorld())
    const game = new Game({ worldFactory, totalLevels: 2 })
    game.start()
    game.player.health = 1
    game.player.shards = 3
    game.player.moveTo(0, 1)

    game.move('up')

    expect(game.status).toBe('playing')
    expect(game.level).toBe(1)
    expect(game.player).toMatchObject({ x: 0, y: 1, health: 3, shards: 0 })
    expect(worldFactory).toHaveBeenLastCalledWith(1)

    game.player.shards = 3
    game.move('up')

    expect(game.status).toBe('won')
  })
})
