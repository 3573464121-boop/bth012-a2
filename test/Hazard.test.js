import { Hazard } from '../src/models/Hazard.js'

describe('Hazard', () => {
  it('damages a player when first triggered', () => {
    const player = { takeDamage: vi.fn() }
    const hazard = new Hazard({ id: 'shade', damage: 2 })

    expect(hazard.trigger(player)).toBe(2)
    expect(player.takeDamage).toHaveBeenCalledWith(2)
    expect(hazard.active).toBe(false)
  })

  it('cannot trigger twice', () => {
    const player = { takeDamage: vi.fn() }
    const hazard = new Hazard({ id: 'shade' })

    hazard.trigger(player)

    expect(hazard.trigger(player)).toBe(0)
    expect(player.takeDamage).toHaveBeenCalledOnce()
  })
})
