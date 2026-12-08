import { GameController } from '../src/ui/GameController.js'
import { MockDocument, MockElement } from './helpers/mockDom.js'

const createGameStub = (status = 'playing') => ({
  move: vi.fn(),
  start: vi.fn(),
  getState: vi.fn(() => ({ status })),
  subscribe: vi.fn(() => vi.fn()),
})

describe('GameController', () => {
  it('mounts the renderer and subscribes to game state', () => {
    const game = createGameStub()
    const renderer = { render: vi.fn() }
    const documentRef = new MockDocument()
    const controller = new GameController({
      game,
      renderer,
      documentRef,
      fullscreenTarget: new MockElement('html'),
    })

    controller.mount()

    expect(game.subscribe).toHaveBeenCalledOnce()
    expect(renderer.render).toHaveBeenCalledOnce()
    expect(documentRef.listeners.has('keydown')).toBe(true)
  })

  it.each([
    ['ArrowUp', 'up'],
    ['s', 'down'],
    ['A', 'left'],
    ['d', 'right'],
  ])('maps the %s key to %s movement', (key, direction) => {
    const game = createGameStub()
    const documentRef = new MockDocument()
    const controller = new GameController({
      game,
      renderer: { render: vi.fn() },
      documentRef,
      fullscreenTarget: new MockElement('html'),
    })
    controller.mount()

    const event = documentRef.dispatchKey(key)

    expect(game.move).toHaveBeenCalledWith(direction)
    expect(event.preventDefault).toHaveBeenCalledOnce()
  })

  it('toggles the Fullscreen API from the F key', async () => {
    const game = createGameStub()
    const documentRef = new MockDocument()
    const fullscreenTarget = new MockElement('html')
    fullscreenTarget.requestFullscreen = vi.fn()
    const controller = new GameController({
      game,
      renderer: { render: vi.fn() },
      documentRef,
      fullscreenTarget,
    })
    controller.mount()

    documentRef.dispatchKey('f')
    await Promise.resolve()

    expect(fullscreenTarget.requestFullscreen).toHaveBeenCalledOnce()
  })

  it('does not capture movement keys after the game ends', () => {
    const game = createGameStub('won')
    const documentRef = new MockDocument()
    const controller = new GameController({
      game,
      renderer: { render: vi.fn() },
      documentRef,
      fullscreenTarget: new MockElement('html'),
    })
    controller.mount()

    const event = documentRef.dispatchKey('ArrowUp')

    expect(game.move).not.toHaveBeenCalled()
    expect(event.preventDefault).not.toHaveBeenCalled()
  })

  it('exits fullscreen when the document is already fullscreen', async () => {
    const documentRef = new MockDocument()
    documentRef.fullscreenElement = new MockElement('html')
    documentRef.exitFullscreen = vi.fn()
    const controller = new GameController({
      game: createGameStub(),
      renderer: { render: vi.fn() },
      documentRef,
      fullscreenTarget: new MockElement('html'),
    })

    await controller.toggleFullscreen()

    expect(documentRef.exitFullscreen).toHaveBeenCalledOnce()
  })

  it('synchronizes the fullscreen label after each game render', () => {
    const game = createGameStub()
    const documentRef = new MockDocument()
    documentRef.fullscreenElement = new MockElement('html')
    const renderer = {
      render: vi.fn(),
      setFullscreenState: vi.fn(),
    }
    const controller = new GameController({
      game,
      renderer,
      documentRef,
      fullscreenTarget: new MockElement('html'),
    })

    controller.mount()

    expect(renderer.setFullscreenState).toHaveBeenCalledWith(true)
  })

  it('removes listeners and unsubscribes when unmounted', () => {
    const unsubscribe = vi.fn()
    const game = createGameStub()
    game.subscribe = vi.fn(() => unsubscribe)
    const documentRef = new MockDocument()
    const controller = new GameController({
      game,
      renderer: { render: vi.fn() },
      documentRef,
      fullscreenTarget: new MockElement('html'),
    })
    controller.mount()

    controller.unmount()

    expect(unsubscribe).toHaveBeenCalledOnce()
    expect(documentRef.listeners.has('keydown')).toBe(false)
    expect(documentRef.listeners.has('fullscreenchange')).toBe(false)
  })
})
