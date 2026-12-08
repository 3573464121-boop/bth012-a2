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
  }

  render(state, handlers) {
    const animateGameEntry = this.previousStatus === 'welcome' && state.status === 'playing'
    this.root.replaceChildren()

    if (state.status === 'welcome') {
      this.renderWelcome(handlers)
      this.previousStatus = state.status
      return
    }

    this.renderGame(state, handlers, animateGameEntry)
    this.previousStatus = state.status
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
      'The ruins have swallowed every flame but yours. Recover three light shards, survive the living shadows, and awaken the northern portal.',
    )
    const startButton = createElement(this.document, 'button', 'primary-button', 'Enter the keep')
    startButton.type = 'button'
    startButton.addEventListener('click', handlers.start)

    const controls = createElement(this.document, 'p', 'welcome-controls', 'Move with Arrow keys or WASD · F toggles fullscreen')
    screen.append(brand, title, subtitle, story, startButton, controls)
    this.root.append(screen)
  }

  renderGame(state, handlers, animateEntry = false) {
    const entryClass = animateEntry ? ' screen-enter' : ''
    const screen = createElement(this.document, 'section', `screen game-screen status-${state.status}${entryClass}`)
    const header = createElement(this.document, 'header', 'game-header')
    const heading = createElement(this.document, 'div', 'heading-group')
    heading.append(
      createElement(this.document, 'p', 'eyebrow', 'Lumen Keep'),
      createElement(this.document, 'h1', 'screen-title', state.status === 'playing' ? 'The ruined court' : 'The lantern’s fate'),
    )

    const actions = createElement(this.document, 'div', 'header-actions')
    const fullscreenButton = createElement(this.document, 'button', 'icon-button', 'Fullscreen')
    fullscreenButton.type = 'button'
    fullscreenButton.addEventListener('click', handlers.fullscreen)
    const restartButton = createElement(this.document, 'button', 'icon-button', 'Restart')
    restartButton.type = 'button'
    restartButton.addEventListener('click', handlers.start)
    actions.append(fullscreenButton, restartButton)
    header.append(heading, actions)

    const content = createElement(this.document, 'div', 'game-layout')
    const boardWrap = createElement(this.document, 'div', 'board-wrap')
    boardWrap.append(this.createBoard(state))
    const sidePanel = this.createSidePanel(state, handlers)
    content.append(boardWrap, sidePanel)
    screen.append(header, content)
    this.root.append(screen)
  }

  createBoard(state) {
    const board = createElement(this.document, 'div', 'game-board')
    board.setAttribute('role', 'grid')
    board.setAttribute('aria-label', 'Lumen Keep map')
    let row = null

    for (const location of state.world) {
      if (location.x === 0) {
        row = createElement(this.document, 'div', 'map-row')
        row.setAttribute('role', 'row')
        board.append(row)
      }

      const classes = ['tile', `tile-${location.type}`]
      const isPlayer = location.x === state.player.x && location.y === state.player.y

      if (location.hazard?.active) {
        classes.push('has-hazard')
      }
      if (isPlayer) {
        classes.push('has-player')
      }

      const tile = createElement(this.document, 'div', classes.join(' '))
      tile.setAttribute('role', 'gridcell')
      tile.setAttribute('aria-label', this.describeLocation(location, isPlayer))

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

      row.append(tile)
    }

    return board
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

  createSidePanel(state, handlers) {
    const panel = createElement(this.document, 'aside', 'side-panel')
    const stats = createElement(this.document, 'div', 'stats')
    stats.append(
      this.createStat('Light', `${state.player.health}/${state.player.maxHealth}`),
      this.createStat('Shards', `${state.player.shards}/3`),
      this.createStat('Steps', String(state.turn)),
    )

    const message = createElement(this.document, 'p', 'game-message', state.message)
    message.setAttribute('role', 'status')
    const legend = createElement(this.document, 'div', 'legend')
    legend.append(
      createElement(this.document, 'h2', 'panel-title', 'Field notes'),
      createElement(this.document, 'p', 'legend-line', '✦ Light shard — collect all three'),
      createElement(this.document, 'p', 'legend-line', '◆ Living shadow — costs one light'),
      createElement(this.document, 'p', 'legend-line', '◌ Portal — your final destination'),
    )

    const controls = this.createTouchControls(handlers)
    panel.append(stats, message, legend, controls)

    if (state.status !== 'playing') {
      const result = createElement(this.document, 'div', 'result-card')
      result.append(
        createElement(this.document, 'p', 'result-label', state.status === 'won' ? 'Keep restored' : 'Journey ended'),
        createElement(this.document, 'h2', 'result-title', state.status === 'won' ? 'The light returns' : 'Darkness falls'),
      )
      const button = createElement(this.document, 'button', 'primary-button', 'Try again')
      button.type = 'button'
      button.addEventListener('click', handlers.start)
      result.append(button)
      panel.append(result)
    }

    return panel
  }

  createStat(label, value) {
    const stat = createElement(this.document, 'div', 'stat')
    stat.append(
      createElement(this.document, 'span', 'stat-label', label),
      createElement(this.document, 'strong', 'stat-value', value),
    )
    return stat
  }

  createTouchControls(handlers) {
    const controls = createElement(this.document, 'div', 'touch-controls')
    controls.setAttribute('role', 'group')
    controls.setAttribute('aria-label', 'Movement controls')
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
      controls.append(button)
    })
    return controls
  }
}
