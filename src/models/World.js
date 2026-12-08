import { Hazard } from './Hazard.js'
import { Item } from './Item.js'
import { Location } from './Location.js'

const WALLS = new Set([
  '1,1', '2,1', '4,1',
  '4,2', '5,2',
  '1,3', '2,3', '4,3',
  '2,4', '4,4',
  '2,5', '4,5', '5,5',
])

const SHARDS = [
  { x: 0, y: 0, id: 'dawn', name: 'Dawn Shard' },
  { x: 6, y: 0, id: 'ember', name: 'Ember Shard' },
  { x: 6, y: 6, id: 'moon', name: 'Moon Shard' },
]

const HAZARDS = [
  { x: 3, y: 1, id: 'shade-a' },
  { x: 5, y: 3, id: 'shade-b' },
  { x: 1, y: 5, id: 'shade-c' },
]

export class World {
  constructor({ width = 7, height = 7 } = {}) {
    this.width = width
    this.height = height
    this.locations = new Map()
  }

  static createLumenKeep() {
    const world = new World()

    for (let y = 0; y < world.height; y += 1) {
      for (let x = 0; x < world.width; x += 1) {
        const key = World.key(x, y)
        const isWall = WALLS.has(key)
        const isPortal = x === 3 && y === 0
        world.locations.set(key, new Location({
          x,
          y,
          type: isWall ? 'wall' : isPortal ? 'portal' : 'floor',
          passable: !isWall,
        }))
      }
    }

    const awardShard = (player) => player.collectShard()
    SHARDS.forEach(({ x, y, id, name }) => {
      world.get(x, y).placeItem(new Item({
        id,
        name,
        description: 'A fragment of the last lantern.',
        icon: '✦',
        onCollect: awardShard,
      }))
    })

    HAZARDS.forEach(({ x, y, id }) => {
      world.get(x, y).placeHazard(new Hazard({ id }))
    })

    return world
  }

  static key(x, y) {
    return `${x},${y}`
  }

  get(x, y) {
    return this.locations.get(World.key(x, y)) ?? null
  }

  canEnter(x, y) {
    const location = this.get(x, y)
    return location !== null && location.passable
  }

  *[Symbol.iterator]() {
    for (const location of this.locations.values()) {
      yield location
    }
  }
}
