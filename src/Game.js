import { Player } from './models/Player.js'
import { World } from './models/World.js'

const DIRECTIONS = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
}

export class Game {
  constructor({
    worldFactory = (level) => World.createLumenKeep(level),
    totalLevels = World.levelCount,
  } = {}) {
    this.worldFactory = worldFactory
    this.totalLevels = totalLevels
    this.listeners = new Set()
    this.status = 'welcome'
    this.message = 'The keep is waiting.'
    this.turn = 0
    this.world = null
    this.player = null
    this.level = 0
  }

  subscribe(listener) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  notify() {
    this.listeners.forEach((listener) => listener(this.getState()))
  }

  start() {
    this.level = 0
    this.world = this.worldFactory(this.level)
    this.player = new Player(this.world.start)
    this.status = 'playing'
    this.message = this.world.intro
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
      this.message = `${location.item.name} recovered (${this.player.shards}/${this.world.requiredShards}).`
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
      if (this.player.shards === this.world.requiredShards) {
        if (this.level < this.totalLevels - 1) {
          this.advanceArea()
        } else {
          this.status = 'won'
          this.message = 'The final portal awakens. Lumen Keep is free!'
        }
      } else {
        const missingShards = this.world.requiredShards - this.player.shards
        this.message = `The portal needs ${missingShards} more shard${missingShards === 1 ? '' : 's'}.`
      }
    }
  }

  advanceArea() {
    this.level += 1
    this.world = this.worldFactory(this.level)
    this.player.prepareForArea(this.world.start.x, this.world.start.y)
    this.message = this.world.intro
  }

  getState() {
    return {
      status: this.status,
      message: this.message,
      turn: this.turn,
      area: this.level + 1,
      totalAreas: this.totalLevels,
      world: this.world,
      player: this.player,
    }
  }
}
