// Learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom'

// Polyfill Web API globals for Next.js API routes testing
import { TextEncoder, TextDecoder } from 'util'

global.TextEncoder = TextEncoder
global.TextDecoder = TextDecoder

// Mock Request, Response, Headers for Next.js API routes
class MockHeaders {
  constructor(init = {}) {
    this._headers = new Map()
    if (init) {
      Object.entries(init).forEach(([key, value]) => {
        this._headers.set(key.toLowerCase(), value)
      })
    }
  }
  get(name) {
    return this._headers.get(name.toLowerCase()) || null
  }
  set(name, value) {
    this._headers.set(name.toLowerCase(), value)
  }
  has(name) {
    return this._headers.has(name.toLowerCase())
  }
  delete(name) {
    this._headers.delete(name.toLowerCase())
  }
  forEach(callback) {
    this._headers.forEach((value, key) => callback(value, key, this))
  }
}

class MockRequest {
  constructor(input, init = {}) {
    this.url = typeof input === 'string' ? input : input.url
    this.method = init.method || 'GET'
    this.headers = new MockHeaders(init.headers)
    this._body = init.body
    this.cache = init.cache || 'default'
    this.credentials = init.credentials || 'same-origin'
    this.destination = ''
    this.integrity = init.integrity || ''
    this.mode = init.mode || 'cors'
    this.redirect = init.redirect || 'follow'
    this.referrer = init.referrer || 'about:client'
    this.referrerPolicy = init.referrerPolicy || ''
  }
  async json() {
    if (typeof this._body === 'string') {
      return JSON.parse(this._body)
    }
    return this._body
  }
  async text() {
    return typeof this._body === 'string' ? this._body : JSON.stringify(this._body)
  }
  clone() {
    return new MockRequest(this.url, {
      method: this.method,
      headers: Object.fromEntries(this.headers._headers),
      body: this._body,
    })
  }
}

class MockResponse {
  constructor(body, init = {}) {
    this._body = body
    this.status = init.status || 200
    this.statusText = init.statusText || ''
    this.headers = new MockHeaders(init.headers)
    this.ok = this.status >= 200 && this.status < 300
    this.type = 'basic'
    this.url = ''
    this.redirected = false
    this.bodyUsed = false
  }
  async json() {
    this.bodyUsed = true
    if (this._body === null || this._body === undefined) {
      return null
    }
    if (typeof this._body === 'string') {
      try {
        return JSON.parse(this._body)
      } catch {
        return this._body
      }
    }
    return this._body
  }
  async text() {
    this.bodyUsed = true
    if (this._body === null || this._body === undefined) {
      return ''
    }
    return typeof this._body === 'string' ? this._body : JSON.stringify(this._body)
  }
  async arrayBuffer() {
    const text = await this.text()
    const encoder = new TextEncoder()
    return encoder.encode(text).buffer
  }
  clone() {
    return new MockResponse(this._body, {
      status: this.status,
      statusText: this.statusText,
      headers: Object.fromEntries(this.headers._headers),
    })
  }
  // Static method required by NextResponse.json()
  static json(data, init = {}) {
    const body = JSON.stringify(data)
    const response = new MockResponse(body, {
      ...init,
      headers: {
        ...init.headers,
        'content-type': 'application/json',
      },
    })
    return response
  }
  // Static redirect method
  static redirect(url, status = 302) {
    return new MockResponse(null, {
      status,
      headers: { location: url },
    })
  }
}

global.Request = MockRequest
global.Response = MockResponse
global.Headers = MockHeaders

// Mock global fetch if needed
global.fetch = jest.fn()
