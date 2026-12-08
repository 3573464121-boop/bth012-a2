export class Item {
  constructor({ id, name, description, icon = '✦', onCollect = () => {} }) {
    this.id = id
    this.name = name
    this.description = description
    this.icon = icon
    this.collected = false
    this.onCollect = onCollect
  }

  collect(player) {
    if (this.collected) {
      return false
    }

    this.collected = true
    this.onCollect(player)
    return true
  }
}
