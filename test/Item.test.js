import { Item } from '../src/models/Item.js'

describe('Item', () => {
  it('stores its descriptive data', () => {
    const item = new Item({ id: 'dawn', name: 'Dawn Shard', description: 'Warm light' })

    expect(item.id).toBe('dawn')
    expect(item.name).toBe('Dawn Shard')
    expect(item.collected).toBe(false)
  })

  it('applies its collection action only once', () => {
    const onCollect = vi.fn()
    const player = { shards: 0 }
    const item = new Item({ id: 'dawn', name: 'Dawn Shard', description: 'Warm light', onCollect })

    expect(item.collect(player)).toBe(true)
    expect(item.collect(player)).toBe(false)
    expect(onCollect).toHaveBeenCalledOnce()
    expect(onCollect).toHaveBeenCalledWith(player)
  })
})
