export class Location {
  constructor({ x, y, type = 'floor', passable = true }) {
    this.x = x
    this.y = y
    this.type = type
    this.passable = passable
    this.item = null
    this.hazard = null
  }

  placeItem(item) {
    this.item = item
    return this
  }

  placeHazard(hazard) {
    this.hazard = hazard
    return this
  }

  removeItem() {
    const item = this.item
    this.item = null
    return item
  }
}
