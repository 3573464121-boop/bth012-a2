import { World } from '../models/World.js'

const createElement = (documentRef, tag, className, text = '') => {
  const element = documentRef.createElement(tag)
  element.className = className
  element.textContent = text
  return element
}

export class DomRenderer {
  constructor({ documentRef, root }) {
    this.document = documentRef
    this.root = root
    this.previousStatus = null
    this.previousHealth = null
    this.gameView = null
  }

  render(state, handlers) {
    if (state.status === 'welcome') {
      if (this.previousStatus !== 'welcome') {
        this.root.replaceChildren()
        this.gameView = null
        this.renderWelcome(handlers)
      }
      this.previousStatus = state.status
      this.previousHealth = null
      return
    }

    if (!this.gameView) {
      this.root.replaceChildren()
      this.renderGame(state, handlers)
    } else {
      this.updateGame(state)
    }

    this.previousStatus = state.status
    this.previousHealth = state.player.health
  }

  renderWelcome(handlers) {
    const screen = createElement(this.document, 'section', 'screen welcome-screen screen-enter')
    screen.setAttribute('aria-labelledby', 'game-title')

    const brand = createElement(this.document, 'p', 'eyebrow', 'A keyboard adventure')
    const title = createElement(this.document, 'h1', 'game-title', 'Lumen Keep')
    title.id = 'game-title'
    const subtitle = createElement(this.document, 'p', 'game-subtitle', 'The Last Lantern')
    const story = createElement(
      this.document,
      'p',
      'story',
      'The ruins have swallowed every flame but yours. Restore three sealed regions, recover their light shards, and escape through the final portal.',
    )
    const startButton = createElement(this.document, 'button', 'primary-button', 'Enter the keep')
    startButton.type = 'button'
    startButton.addEventListener('click', handlers.start)

    const controls = createElement(this.document, 'p', 'welcome-controls', 'Move with Arrow keys or WASD · F toggles fullscreen')
    screen.append(brand, title, subtitle, story, startButton, controls)
    this.root.append(screen)
  }

  renderGame(state, handlers) {
    const screen = createElement(this.document, 'section', 'screen game-screen screen-enter')
    const header = createElement(this.document, 'header', 'game-header')
    const heading = createElement(this.document, 'div', 'heading-group')
    const title = createElement(this.document, 'h1', 'screen-title')
    heading.append(createElement(this.document, 'p', 'eyebrow', 'Lumen Keep'), title)

    const actions = createElement(this.document, 'div', 'header-actions')
    const fullscreenButton = createElement(this.document, 'button', 'icon-button', 'Fullscreen')
    fullscreenButton.type = 'button'
    fullscreenButton.setAttribute('aria-pressed', 'false')
    fullscreenButton.addEventListener('click', handlers.fullscreen)
    const restartButton = createElement(this.document, 'button', 'icon-button', 'Restart')
    restartButton.type = 'button'
    restartButton.addEventListener('click', handlers.start)
    actions.append(fullscreenButton, restartButton)
    header.append(heading, actions)

    const content = createElement(this.document, 'div', 'game-layout')
    const boardWrap = createElement(this.document, 'div', 'board-wrap')
    const board = this.createBoard(state.world)
    boardWrap.append(board)

    const sidePanel = createElement(this.document, 'aside', 'side-panel')
    const stats = createElement(this.document, 'div', 'stats')
    const healthValue = this.createStat(stats, 'Light')
    const shardsValue = this.createStat(stats, 'Shards')
    const turnsValue = this.createStat(stats, 'Steps')
    const areaValue = this.createStat(stats, 'Area')
    const message = createElement(this.document, 'p', 'game-message')
    message.setAttribute('role', 'status')
    message.setAttribute('aria-live', 'polite')
    const resultHost = createElement(this.document, 'div', 'result-host')
    const legend = this.createLegend()
    const { controls, buttons: moveButtons } = this.createTouchControls(handlers)
    sidePanel.append(stats, message, resultHost, legend, controls)

    content.append(boardWrap, sidePanel)
    screen.append(header, content)
    this.root.append(screen)

    this.gameView = {
      screen,
      title,
      fullscreenButton,
      healthValue,
      shardsValue,
      turnsValue,
      areaValue,
      board,
      message,
      resultHost,
      moveButtons,
      restart: handlers.start,
    }
    this.updateGame(state, { animateEntry: true })
  }

  createBoard(world) {
    const board = createElement(this.document, 'div', 'game-board')
    board.setAttribute('role', 'grid')
    board.setAttribute('aria-label', 'Lumen Keep map')
    this.tiles = new Map()
    let row = null

    for (const location of world) {
      if (location.x === 0) {
        row = createElement(this.document, 'div', 'map-row')
        row.setAttribute('role', 'row')
        board.append(row)
      }

      const tile = createElement(this.document, 'div', 'tile')
      tile.setAttribute('role', 'gridcell')
      this.tiles.set(World.key(location.x, location.y), tile)
      row.append(tile)
    }

    return board
  }

  updateGame(state, { animateEntry = false } = {}) {
    const view = this.gameView
    const tookDamage = this.previousHealth !== null && state.player.health < this.previousHealth
    const enteredResult = this.previousStatus === 'playing' && state.status !== 'playing'

    view.screen.className = `screen game-screen theme-${state.world.theme} status-${state.status}${animateEntry ? ' screen-enter' : ''}`
    if (tookDamage) {
      void view.screen.offsetWidth
      view.screen.className += ' is-damaged'
    }

    view.title.textContent = state.status === 'playing' ? state.world.name : 'The lantern’s fate'
    view.healthValue.textContent = `${state.player.health}/${state.player.maxHealth}`
    view.shardsValue.textContent = `${state.player.shards}/${state.world.requiredShards}`
    view.turnsValue.textContent = String(state.turn)
    view.areaValue.textContent = `${state.area}/${state.totalAreas}`
    view.message.textContent = state.message
    view.board.setAttribute('aria-label', `${state.world.name} map`)

    for (const location of state.world) {
      this.updateTile(this.tiles.get(World.key(location.x, location.y)), location, state.player)
    }

    const controlsDisabled = state.status !== 'playing'
    view.moveButtons.forEach((button) => {
      button.disabled = controlsDisabled
    })
    this.updateResult(state, enteredResult)
  }

  updateTile(tile, location, player) {
    const isPlayer = location.x === player.x && location.y === player.y
    const renderKey = [
      location.type,
      location.item?.id ?? '',
      location.hazard?.active ? location.hazard.id : '',
      isPlayer ? 'player' : '',
    ].join('|')

    if (tile.getAttribute('data-render-key') === renderKey) {
      return
    }

    const classes = ['tile', `tile-${location.type}`]
    if (location.hazard?.active) classes.push('has-hazard')
    if (isPlayer) classes.push('has-player')
    tile.className = classes.join(' ')
    tile.setAttribute('aria-label', this.describeLocation(location, isPlayer))
    tile.setAttribute('data-render-key', renderKey)
    tile.replaceChildren()

    if (location.type === 'portal') {
      tile.append(this.createSprite('assets/portal.svg', 'Portal', 'sprite sprite-portal'))
    }
    if (location.item) {
      tile.append(this.createSprite('assets/shard.svg', location.item.name, 'sprite sprite-shard'))
    }
    if (location.hazard?.active) {
      tile.append(this.createSprite('assets/shadow.svg', location.hazard.name, 'sprite sprite-shadow'))
    }
    if (isPlayer) {
      tile.append(this.createSprite('assets/lantern-bearer.svg', 'Lantern bearer', 'sprite sprite-player'))
    }
  }

  updateResult(state, shouldFocus) {
    const host = this.gameView.resultHost
    if (state.status === 'playing') {
      host.replaceChildren()
      return
    }

    if (host.children.length === 0) {
      const result = createElement(this.document, 'div', 'result-card')
      result.setAttribute('tabindex', '-1')
      result.append(
        createElement(this.document, 'p', 'result-label', state.status === 'won' ? 'Keep restored' : 'Journey ended'),
        createElement(this.document, 'h2', 'result-title', state.status === 'won' ? 'The light returns' : 'Darkness falls'),
      )
      const button = createElement(this.document, 'button', 'primary-button', 'Try again')
      button.type = 'button'
      button.addEventListener('click', this.gameView.restart)
      result.append(button)
      host.append(result)
    }

    if (shouldFocus) {
      host.children[0].focus()
    }
  }

  createSprite(source, alt, className) {
    const image = this.document.createElement('img')
    image.src = source
    image.alt = alt
    image.className = className
    image.draggable = false
    return image
  }

  describeLocation(location, isPlayer) {
    const contents = [location.type]
    if (location.item) contents.push(location.item.name)
    if (location.hazard?.active) contents.push(location.hazard.name)
    if (isPlayer) contents.push('player')
    return contents.join(', ')
  }

  createLegend() {
    const legend = createElement(this.document, 'div', 'legend')
    legend.append(
      createElement(this.document, 'h2', 'panel-title', 'Field notes'),
      createElement(this.document, 'p', 'legend-line', '✦ Light shard — collect three per area'),
      createElement(this.document, 'p', 'legend-line', '◆ Living shadow — costs one light'),
      createElement(this.document, 'p', 'legend-line', '◌ Portal — opens the way forward'),
    )
    return legend
  }

  createStat(stats, label) {
    const stat = createElement(this.document, 'div', 'stat')
    const value = createElement(this.document, 'strong', 'stat-value')
    stat.append(createElement(this.document, 'span', 'stat-label', label), value)
    stats.append(stat)
    return value
  }

  createTouchControls(handlers) {
    const controls = createElement(this.document, 'div', 'touch-controls')
    controls.setAttribute('role', 'group')
    controls.setAttribute('aria-label', 'Movement controls')
    const buttons = []
    const definitions = [
      ['up', '↑'],
      ['left', '←'],
      ['down', '↓'],
      ['right', '→'],
    ]

    definitions.forEach(([direction, symbol]) => {
      const button = createElement(this.document, 'button', `move-button move-${direction}`, symbol)
      button.type = 'button'
      button.setAttribute('aria-label', `Move ${direction}`)
      button.addEventListener('click', () => handlers.move(direction))
      buttons.push(button)
      controls.append(button)
    })
    return { controls, buttons }
  }

  setFullscreenState(isFullscreen) {
    if (!this.gameView) return
    this.gameView.fullscreenButton.textContent = isFullscreen ? 'Exit fullscreen' : 'Fullscreen'
    this.gameView.fullscreenButton.setAttribute('aria-pressed', String(isFullscreen))
  }
}
