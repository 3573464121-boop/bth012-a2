import { World } from '../src/models/World.js'

describe('World', () => {
  it('creates the complete seven by seven keep', () => {
    const world = World.createLumenKeep()

    expect(world.width).toBe(7)
    expect(world.height).toBe(7)
    expect([...world]).toHaveLength(49)
  })

  it('uses a generator to iterate locations in map order', () => {
    const world = World.createLumenKeep()
    const iterator = world[Symbol.iterator]()

    expect(iterator.next().value).toMatchObject({ x: 0, y: 0 })
    expect(typeof iterator.next).toBe('function')
  })

  it('rejects walls and out-of-bounds coordinates', () => {
    const world = World.createLumenKeep()

    expect(world.canEnter(1, 1)).toBe(false)
    expect(world.canEnter(-1, 0)).toBe(false)
    expect(world.canEnter(0, 6)).toBe(true)
  })

  it('places three shards, three hazards, and one portal', () => {
    const locations = [...World.createLumenKeep()]

    expect(locations.filter((location) => location.item)).toHaveLength(3)
    expect(locations.filter((location) => location.hazard)).toHaveLength(3)
    expect(locations.filter((location) => location.type === 'portal')).toHaveLength(1)
  })

  it('provides three distinct campaign areas', () => {
    const worlds = Array.from(
      { length: World.levelCount },
      (_, index) => World.createLumenKeep(index),
    )
    const wallLayouts = worlds.map((world) => [...world]
      .filter((location) => !location.passable)
      .map((location) => World.key(location.x, location.y))
      .join('|'))

    expect(worlds).toHaveLength(3)
    expect(new Set(worlds.map((world) => world.name)).size).toBe(3)
    expect(new Set(wallLayouts).size).toBe(3)
  })

  it.each([0, 1, 2])('keeps every passable tile reachable in area %s', (levelIndex) => {
    const world = World.createLumenKeep(levelIndex)
    const pending = [world.start]
    const visited = new Set()
    const directions = [[0, -1], [0, 1], [-1, 0], [1, 0]]

    while (pending.length > 0) {
      const { x, y } = pending.shift()
      const key = World.key(x, y)
      if (visited.has(key) || !world.canEnter(x, y)) continue
      visited.add(key)
      directions.forEach(([dx, dy]) => pending.push({ x: x + dx, y: y + dy }))
    }

    const passableKeys = [...world]
      .filter((location) => location.passable)
      .map((location) => World.key(location.x, location.y))
    expect(passableKeys.every((key) => visited.has(key))).toBe(true)
  })

  it.each([0, 1, 2])('offers safe routes to every objective in area %s', (levelIndex) => {
    const world = World.createLumenKeep(levelIndex)
    const pending = [world.start]
    const visited = new Set()
    const directions = [[0, -1], [0, 1], [-1, 0], [1, 0]]

    while (pending.length > 0) {
      const { x, y } = pending.shift()
      const key = World.key(x, y)
      const location = world.get(x, y)
      if (visited.has(key) || !location?.passable || location.hazard) continue
      visited.add(key)
      directions.forEach(([dx, dy]) => pending.push({ x: x + dx, y: y + dy }))
    }

    const objectiveKeys = [...world]
      .filter((location) => location.item || location.type === 'portal')
      .map((location) => World.key(location.x, location.y))
    expect(objectiveKeys.every((key) => visited.has(key))).toBe(true)
  })

  it('rejects an unknown campaign area', () => {
    expect(() => World.createLumenKeep(99)).toThrow(RangeError)
  })
})
