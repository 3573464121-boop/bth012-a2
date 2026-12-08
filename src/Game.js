import { Player } from './models/Player.js'
import { World } from './models/World.js'

const DIRECTIONS = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
}

export class Game {
  constructor({ worldFactory = World.createLumenKeep } = {}) {
    this.worldFactory = worldFactory
    this.listeners = new Set()
    this.status = 'welcome'
    this.message = 'The keep is waiting.'
    this.turn = 0
    this.world = null
    this.player = null
  }

  subscribe(listener) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  notify() {
    this.listeners.forEach((listener) => listener(this.getState()))
  }

  start() {
    this.world = this.worldFactory()
    this.player = new Player()
    this.status = 'playing'
    this.message = 'Find the three light shards and reach the northern portal.'
    this.turn = 0
    this.notify()
  }

  move(direction) {
    if (this.status !== 'playing' || !DIRECTIONS[direction]) {
      return false
    }

    const [dx, dy] = DIRECTIONS[direction]
    const nextX = this.player.x + dx
    const nextY = this.player.y + dy

    if (!this.world.canEnter(nextX, nextY)) {
      this.message = 'Ancient stone blocks the way.'
      this.notify()
      return false
    }

    this.player.moveTo(nextX, nextY)
    this.turn += 1
    this.resolveLocation(this.world.get(nextX, nextY))
    this.notify()
    return true
  }

  resolveLocation(location) {
    this.message = 'The lantern hums softly.'

    if (location.item?.collect(this.player)) {
      this.message = `${location.item.name} recovered (${this.player.shards}/3).`
      location.removeItem()
    }

    if (location.hazard?.active) {
      location.hazard.trigger(this.player)
      this.message = `A living shadow strikes! ${this.player.health} light remains.`
    }

    if (!this.player.isAlive) {
      this.status = 'lost'
      this.message = 'The last lantern has gone dark.'
      return
    }

    if (location.type === 'portal') {
      if (this.player.shards === 3) {
        this.status = 'won'
        this.message = 'The portal awakens. Lumen Keep is free!'
      } else {
        this.message = `The portal needs ${3 - this.player.shards} more shard${this.player.shards === 2 ? '' : 's'}.`
      }
    }
  }

  getState() {
    return {
      status: this.status,
      message: this.message,
      turn: this.turn,
      world: this.world,
      player: this.player,
    }
  }
}
