const KEY_DIRECTIONS = {
  ArrowUp: 'up',
  w: 'up',
  W: 'up',
  ArrowDown: 'down',
  s: 'down',
  S: 'down',
  ArrowLeft: 'left',
  a: 'left',
  A: 'left',
  ArrowRight: 'right',
  d: 'right',
  D: 'right',
}

export class GameController {
  constructor({ game, renderer, documentRef, fullscreenTarget }) {
    this.game = game
    this.renderer = renderer
    this.document = documentRef
    this.fullscreenTarget = fullscreenTarget
    this.handlers = {
      start: () => this.game.start(),
      move: (direction) => this.game.move(direction),
      fullscreen: () => this.toggleFullscreen(),
    }
    this.handleKeydown = (event) => {
      const direction = KEY_DIRECTIONS[event.key]
      if (direction) {
        event.preventDefault()
        this.game.move(direction)
      } else if (event.key === 'f' || event.key === 'F') {
        event.preventDefault()
        this.toggleFullscreen()
      }
    }
  }

  mount() {
    this.unsubscribe = this.game.subscribe((state) => this.renderer.render(state, this.handlers))
    this.document.addEventListener('keydown', this.handleKeydown)
    this.renderer.render(this.game.getState(), this.handlers)
  }

  unmount() {
    this.unsubscribe?.()
    this.document.removeEventListener('keydown', this.handleKeydown)
  }

  async toggleFullscreen() {
    if (this.document.fullscreenElement) {
      await this.document.exitFullscreen?.()
      return
    }

    await this.fullscreenTarget.requestFullscreen?.()
  }
}
