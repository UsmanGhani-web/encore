// Self-contained minimal test: hooks defined inside the describe block.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { connectTestDb, disconnectTestDb } from './testDb.js'

describe('minimal infra test', () => {
  beforeAll(connectTestDb)
  afterAll(disconnectTestDb)
  it('basic assertion works', () => {
    expect(1 + 1).toBe(2)
  })
})
