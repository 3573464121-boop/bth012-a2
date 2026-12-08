export class Player {
  constructor({ x = 0, y = 6, maxHealth = 3 } = {}) {
    this.x = x
    this.y = y
    this.maxHealth = maxHealth
    this.health = maxHealth
    this.shards = 0
  }

  moveTo(x, y) {
    this.x = x
    this.y = y
  }

  takeDamage(amount) {
    this.health = Math.max(0, this.health - amount)
    return this.health
  }

  collectShard() {
    this.shards += 1
    return this.shards
  }

  prepareForArea(x, y) {
    this.moveTo(x, y)
    this.health = this.maxHealth
    this.shards = 0
  }

  get isAlive() {
    return this.health > 0
  }
}
