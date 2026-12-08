import { Player } from '../src/models/Player.js'

describe('Player', () => {
  it('starts at the entrance with full health', () => {
    const player = new Player()

    expect(player.x).toBe(0)
    expect(player.y).toBe(6)
    expect(player.health).toBe(3)
    expect(player.isAlive).toBe(true)
  })

  it('moves to a new coordinate', () => {
    const player = new Player()

    player.moveTo(2, 4)

    expect([player.x, player.y]).toEqual([2, 4])
  })

  it('collects shards and never drops health below zero', () => {
    const player = new Player({ maxHealth: 2 })

    expect(player.collectShard()).toBe(1)
    expect(player.takeDamage(10)).toBe(0)
    expect(player.isAlive).toBe(false)
  })

  it('prepares for a new area with restored light and no shards', () => {
    const player = new Player()
    player.takeDamage(2)
    player.collectShard()

    player.prepareForArea(6, 6)

    expect(player).toMatchObject({ x: 6, y: 6, health: 3, shards: 0 })
  })
})
