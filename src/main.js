import { Game } from './Game.js'
import { GameController } from './ui/GameController.js'
import { DomRenderer } from './ui/DomRenderer.js'

const root = document.querySelector('#app')
const game = new Game()
const renderer = new DomRenderer({ documentRef: document, root })
const controller = new GameController({
  game,
  renderer,
  documentRef: document,
  fullscreenTarget: document.documentElement,
})

controller.mount()
