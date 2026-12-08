export class Hazard {
  constructor({ id, name = 'Living shadow', damage = 1, icon = '◆' }) {
    this.id = id
    this.name = name
    this.damage = damage
    this.icon = icon
    this.active = true
  }

  trigger(player) {
    if (!this.active) {
      return 0
    }

    this.active = false
    player.takeDamage(this.damage)
    return this.damage
  }
}
