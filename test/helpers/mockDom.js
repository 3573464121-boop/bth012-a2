export class MockElement {
  constructor(tagName, ownerDocument = null) {
    this.tagName = tagName.toUpperCase()
    this.ownerDocument = ownerDocument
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
    this.disabled = false
    this.offsetWidth = 100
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
    if (this.disabled) return
    this.focus()
    this.listeners.get('click')?.({ target: this })
  }

  focus() {
    if (this.ownerDocument) {
      this.ownerDocument.activeElement = this
    }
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
    this.activeElement = null
    this.documentElement = new MockElement('html', this)
  }

  createElement(tagName) {
    return new MockElement(tagName, this)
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
