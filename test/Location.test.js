import { Location } from '../src/models/Location.js'

describe('Location', () => {
  it('represents a passable floor by default', () => {
    const location = new Location({ x: 2, y: 3 })

    expect(location).toMatchObject({ x: 2, y: 3, type: 'floor', passable: true })
  })

  it('places and removes an item', () => {
    const location = new Location({ x: 0, y: 0 })
    const item = { id: 'shard' }

    expect(location.placeItem(item)).toBe(location)
    expect(location.removeItem()).toBe(item)
    expect(location.item).toBeNull()
  })

  it('places a hazard', () => {
    const location = new Location({ x: 0, y: 0 })
    const hazard = { id: 'shadow' }

    expect(location.placeHazard(hazard)).toBe(location)
    expect(location.hazard).toBe(hazard)
  })
})
