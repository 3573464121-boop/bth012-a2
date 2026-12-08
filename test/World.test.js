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
})
