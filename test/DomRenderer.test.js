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

  it('keeps the game interface and focused control stable between moves', () => {
    const documentRef = new MockDocument()
    const root = new MockElement('main')
    const renderer = new DomRenderer({ documentRef, root })
    const game = new Game()
    const handlers = {
      start: vi.fn(),
      move: (direction) => game.move(direction),
      fullscreen: vi.fn(),
    }
    game.start()
    renderer.render(game.getState(), handlers)
    const screen = root.findByClass('game-screen')
    const moveButton = root.findByClass('move-right')

    moveButton.click()
    renderer.render(game.getState(), handlers)

    expect(root.findByClass('game-screen')).toBe(screen)
    expect(root.findByClass('move-right')).toBe(moveButton)
    expect(documentRef.activeElement).toBe(moveButton)
  })

  it('shows damage feedback whenever the player loses health', () => {
    const documentRef = new MockDocument()
    const root = new MockElement('main')
    const renderer = new DomRenderer({ documentRef, root })
    const game = new Game()
    const handlers = { start: vi.fn(), move: vi.fn(), fullscreen: vi.fn() }
    game.start()
    renderer.render(game.getState(), handlers)

    game.move('up')
    renderer.render(game.getState(), handlers)
    game.move('right')
    renderer.render(game.getState(), handlers)

    expect(root.findByClass('game-screen').className).toContain('is-damaged')
  })

  it('disables movement and focuses the result when the game ends', () => {
    const documentRef = new MockDocument()
    const root = new MockElement('main')
    const renderer = new DomRenderer({ documentRef, root })
    const game = new Game()
    const handlers = { start: vi.fn(), move: vi.fn(), fullscreen: vi.fn() }
    game.start()
    renderer.render(game.getState(), handlers)

    game.status = 'won'
    game.message = 'The keep is free.'
    renderer.render(game.getState(), handlers)

    expect(root.findAllByClass('move-button').every((button) => button.disabled)).toBe(true)
    expect(documentRef.activeElement).toBe(root.findByClass('result-card'))
  })

  it('updates the fullscreen control state', () => {
    const documentRef = new MockDocument()
    const root = new MockElement('main')
    const renderer = new DomRenderer({ documentRef, root })
    const game = new Game()
    game.start()
    renderer.render(game.getState(), { start: vi.fn(), move: vi.fn(), fullscreen: vi.fn() })

    renderer.setFullscreenState(true)

    expect(root.findByClass('icon-button').textContent).toBe('Exit fullscreen')
    expect(root.findByClass('icon-button').getAttribute('aria-pressed')).toBe('true')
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
