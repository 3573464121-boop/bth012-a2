export class MockElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase()
    this.children = []
    this.attributes = new Map()
    this.listeners = new Map()
    this.className = ''
    this.textContent = ''
    this.id = ''
    this.type = ''
    this.src = ''
    this.alt = ''
    this.draggable = true
  }

  append(...children) {
    this.children.push(...children)
  }

  replaceChildren(...children) {
    this.children = [...children]
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value))
  }

  getAttribute(name) {
    return this.attributes.get(name) ?? null
  }

  addEventListener(type, listener) {
    this.listeners.set(type, listener)
  }

  removeEventListener(type, listener) {
    if (this.listeners.get(type) === listener) {
      this.listeners.delete(type)
    }
  }

  click() {
    this.listeners.get('click')?.({ target: this })
  }

  findByClass(className) {
    if (this.className.split(' ').includes(className)) {
      return this
    }

    for (const child of this.children) {
      const match = child.findByClass?.(className)
      if (match) return match
    }
    return null
  }

  findAllByClass(className) {
    const ownMatches = this.className.split(' ').includes(className) ? [this] : []
    return this.children.reduce(
      (matches, child) => matches.concat(child.findAllByClass?.(className) ?? []),
      ownMatches,
    )
  }
}

export class MockDocument {
  constructor() {
    this.listeners = new Map()
    this.fullscreenElement = null
    this.documentElement = new MockElement('html')
  }

  createElement(tagName) {
    return new MockElement(tagName)
  }

  addEventListener(type, listener) {
    this.listeners.set(type, listener)
  }

  removeEventListener(type, listener) {
    if (this.listeners.get(type) === listener) {
      this.listeners.delete(type)
    }
  }

  dispatchKey(key) {
    const event = {
      key,
      preventDefault: vi.fn(),
    }
    this.listeners.get('keydown')?.(event)
    return event
  }
}
