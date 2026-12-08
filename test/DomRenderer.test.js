import { Game } from '../src/Game.js'
import { DomRenderer } from '../src/ui/DomRenderer.js'
import { MockDocument, MockElement } from './helpers/mockDom.js'

describe('DomRenderer', () => {
  it('renders a welcome screen wired to the start handler', () => {
    const documentRef = new MockDocument()
    const root = new MockElement('main')
    const renderer = new DomRenderer({ documentRef, root })
    const start = vi.fn()

    renderer.render(new Game().getState(), { start })
    root.findByClass('primary-button').click()

    expect(root.findByClass('welcome-screen')).not.toBeNull()
    expect(start).toHaveBeenCalledOnce()
  })

  it('renders all 49 map cells from the World iterator', () => {
    const documentRef = new MockDocument()
    const root = new MockElement('main')
    const renderer = new DomRenderer({ documentRef, root })
    const game = new Game()
    game.start()

    renderer.render(game.getState(), {
      start: vi.fn(),
      move: vi.fn(),
      fullscreen: vi.fn(),
    })

    expect(root.findAllByClass('tile')).toHaveLength(49)
    expect(root.findAllByClass('sprite-player')).toHaveLength(1)
    expect(root.findAllByClass('sprite-shard')).toHaveLength(3)
  })

  it('animates the game screen only when entering from the welcome screen', () => {
    const documentRef = new MockDocument()
    const root = new MockElement('main')
    const renderer = new DomRenderer({ documentRef, root })
    const game = new Game()
    const handlers = {
      start: vi.fn(),
      move: vi.fn(),
      fullscreen: vi.fn(),
    }

    renderer.render(game.getState(), handlers)
    game.start()
    renderer.render(game.getState(), handlers)

    expect(root.findByClass('game-screen').className).toContain('screen-enter')

    game.move('right')
    renderer.render(game.getState(), handlers)

    expect(root.findByClass('game-screen').className).not.toContain('screen-enter')
  })

  it('wires touch movement buttons through a closure', () => {
    const documentRef = new MockDocument()
    const root = new MockElement('main')
    const renderer = new DomRenderer({ documentRef, root })
    const game = new Game()
    const move = vi.fn()
    game.start()

    renderer.render(game.getState(), {
      start: vi.fn(),
      move,
      fullscreen: vi.fn(),
    })
    root.findByClass('move-right').click()

    expect(move).toHaveBeenCalledWith('right')
  })

  it('uses semantic classes instead of inline style attributes', () => {
    const documentRef = new MockDocument()
    const root = new MockElement('main')
    const renderer = new DomRenderer({ documentRef, root })
    const game = new Game()
    game.start()

    renderer.render(game.getState(), {
      start: vi.fn(),
      move: vi.fn(),
      fullscreen: vi.fn(),
    })

    expect(root.findAllByClass('tile').every((tile) => tile.getAttribute('style') === null)).toBe(true)
  })
})
