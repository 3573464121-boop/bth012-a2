import { Hazard } from './Hazard.js'
import { Item } from './Item.js'
import { Location } from './Location.js'

const LEVELS = [
  {
    id: 'ruined-court',
    name: 'The ruined court',
    theme: 'courtyard',
    intro: 'Recover three light shards and awaken the northern portal.',
    start: { x: 0, y: 6 },
    portal: { x: 3, y: 0 },
    walls: [
      '1,1', '2,1', '4,1',
      '4,2', '5,2',
      '1,3', '2,3', '4,3',
      '2,4', '4,4',
      '2,5', '4,5', '5,5',
    ],
    shards: [
      { x: 0, y: 0, id: 'dawn', name: 'Dawn Shard' },
      { x: 6, y: 0, id: 'ember', name: 'Ember Shard' },
      { x: 6, y: 6, id: 'moon', name: 'Moon Shard' },
    ],
    hazards: [
      { x: 3, y: 1, id: 'shade-a', name: 'Living shadow' },
      { x: 5, y: 3, id: 'shade-b', name: 'Living shadow' },
      { x: 1, y: 5, id: 'shade-c', name: 'Living shadow' },
    ],
  },
  {
    id: 'moonlit-cloister',
    name: 'The moonlit cloister',
    theme: 'cloister',
    intro: 'Moonlight reveals a second seal. Restore its three scattered echoes.',
    start: { x: 6, y: 6 },
    portal: { x: 0, y: 0 },
    walls: [
      '2,0', '4,0',
      '0,1', '2,1', '4,1', '6,1',
      '2,2', '4,2',
      '2,4', '4,4',
      '0,5', '2,5', '4,5', '6,5',
    ],
    shards: [
      { x: 6, y: 0, id: 'star', name: 'Star Shard' },
      { x: 3, y: 2, id: 'tide', name: 'Tide Shard' },
      { x: 0, y: 6, id: 'echo', name: 'Echo Shard' },
    ],
    hazards: [
      { x: 6, y: 4, id: 'wraith-a', name: 'Moon wraith' },
      { x: 3, y: 4, id: 'wraith-b', name: 'Moon wraith' },
      { x: 0, y: 4, id: 'wraith-c', name: 'Moon wraith' },
    ],
  },
  {
    id: 'ember-vault',
    name: 'The ember vault',
    theme: 'vault',
    intro: 'The final vault burns below. Reforge the lantern and escape the keep.',
    start: { x: 3, y: 6 },
    portal: { x: 3, y: 0 },
    walls: [
      '0,1', '2,1', '4,1', '6,1',
      '2,2', '4,2',
      '0,3', '2,3', '4,3', '6,3',
      '2,4', '4,4',
      '0,5', '2,5', '4,5', '6,5',
    ],
    shards: [
      { x: 0, y: 0, id: 'ash', name: 'Ash Shard' },
      { x: 6, y: 0, id: 'crown', name: 'Crown Shard' },
      { x: 0, y: 6, id: 'heart', name: 'Heart Shard' },
    ],
    hazards: [
      { x: 0, y: 2, id: 'cinder-a', name: 'Cinder shade' },
      { x: 6, y: 2, id: 'cinder-b', name: 'Cinder shade' },
      { x: 3, y: 3, id: 'cinder-c', name: 'Cinder shade' },
      { x: 1, y: 5, id: 'cinder-d', name: 'Cinder shade' },
    ],
  },
]

export class World {
  constructor({
    width = 7,
    height = 7,
    id = 'custom-world',
    name = 'The forgotten chamber',
    theme = 'courtyard',
    intro = 'Find the light and reach the portal.',
    start = { x: 0, y: height - 1 },
    requiredShards = 3,
  } = {}) {
    this.width = width
    this.height = height
    this.id = id
    this.name = name
    this.theme = theme
    this.intro = intro
    this.start = { ...start }
    this.requiredShards = requiredShards
    this.locations = new Map()
  }

  static get levelCount() {
    return LEVELS.length
  }

  static createLumenKeep(levelIndex = 0) {
    const level = LEVELS[levelIndex]
    if (!level) {
      throw new RangeError(`Unknown Lumen Keep area: ${levelIndex}`)
    }

    const world = new World(level)
    const walls = new Set(level.walls)

    for (let y = 0; y < world.height; y += 1) {
      for (let x = 0; x < world.width; x += 1) {
        const key = World.key(x, y)
        const isWall = walls.has(key)
        const isPortal = x === level.portal.x && y === level.portal.y
        world.locations.set(key, new Location({
          x,
          y,
          type: isWall ? 'wall' : isPortal ? 'portal' : 'floor',
          passable: !isWall,
        }))
      }
    }

    const awardShard = (player) => player.collectShard()
    level.shards.forEach(({ x, y, id, name }) => {
      world.get(x, y).placeItem(new Item({
        id: `${level.id}-${id}`,
        name,
        description: 'A fragment of the last lantern.',
        icon: '✦',
        onCollect: awardShard,
      }))
    })

    level.hazards.forEach(({ x, y, id, name }) => {
      world.get(x, y).placeHazard(new Hazard({ id: `${level.id}-${id}`, name }))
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
