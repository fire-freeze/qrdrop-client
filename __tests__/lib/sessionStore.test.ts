/**
 * Tests for lib/sessionStore.ts
 *
 * The store uses a globalThis singleton, so each test suite isolates itself by
 * clearing the store before running.
 */
import { ensureSession, addDrop, listDrops } from '@/lib/sessionStore'
import type { Drop } from '@/lib/sessionStore'

/** Helper to wipe the global store between tests */
function clearStore() {
  const g = globalThis as unknown as { __qrdropStore?: unknown }
  delete g.__qrdropStore
}

// ---------------------------------------------------------------------------
// ensureSession
// ---------------------------------------------------------------------------
describe('ensureSession()', () => {
  beforeEach(clearStore)

  it('creates a new session when none exists', () => {
    const session = ensureSession('room-1')
    expect(session.id).toBe('room-1')
    expect(session.drops).toEqual([])
    expect(typeof session.createdAt).toBe('number')
    expect(typeof session.updatedAt).toBe('number')
  })

  it('returns the same session on repeated calls', () => {
    const a = ensureSession('room-2')
    const b = ensureSession('room-2')
    expect(a).toBe(b)
  })

  it('updates updatedAt on repeated calls', () => {
    const a = ensureSession('room-3')
    const firstUpdated = a.updatedAt

    // Advance time slightly
    jest.spyOn(Date, 'now').mockReturnValue(firstUpdated + 500)
    ensureSession('room-3')
    jest.restoreAllMocks()

    expect(a.updatedAt).toBeGreaterThan(firstUpdated)
  })

  it('isolates different sessions', () => {
    ensureSession('alpha')
    ensureSession('beta')
    const alpha = ensureSession('alpha')
    const beta = ensureSession('beta')
    expect(alpha.id).toBe('alpha')
    expect(beta.id).toBe('beta')
    expect(alpha).not.toBe(beta)
  })
})

// ---------------------------------------------------------------------------
// addDrop
// ---------------------------------------------------------------------------
describe('addDrop()', () => {
  beforeEach(clearStore)

  const textDrop: Drop = {
    id: 'drop-1',
    kind: 'text',
    text: 'hello world',
    createdAt: 1000,
  }

  const fileDrop: Drop = {
    id: 'drop-2',
    kind: 'file',
    filename: 'photo.png',
    mime: 'image/png',
    dataUrl: 'data:image/png;base64,abc',
    createdAt: 2000,
  }

  it('adds a text drop to a session', () => {
    const session = addDrop('room-1', textDrop)
    expect(session.drops).toHaveLength(1)
    expect(session.drops[0]).toEqual(textDrop)
  })

  it('adds a file drop to a session', () => {
    const session = addDrop('room-1', fileDrop)
    expect(session.drops[0].kind).toBe('file')
    if (session.drops[0].kind === 'file') {
      expect(session.drops[0].filename).toBe('photo.png')
    }
  })

  it('appends multiple drops in order', () => {
    addDrop('room-2', textDrop)
    addDrop('room-2', fileDrop)
    const session = ensureSession('room-2')
    expect(session.drops).toHaveLength(2)
    expect(session.drops[0].id).toBe('drop-1')
    expect(session.drops[1].id).toBe('drop-2')
  })

  it('creates the session if it does not yet exist', () => {
    const session = addDrop('brand-new', textDrop)
    expect(session.id).toBe('brand-new')
  })
})

// ---------------------------------------------------------------------------
// listDrops
// ---------------------------------------------------------------------------
describe('listDrops()', () => {
  beforeEach(clearStore)

  const dropAt = (id: string, createdAt: number): Drop => ({
    id,
    kind: 'text',
    text: `msg-${id}`,
    createdAt,
  })

  it('returns empty array for unknown session', () => {
    expect(listDrops('unknown', 0)).toEqual([])
  })

  it('returns all drops when since=0', () => {
    addDrop('room', dropAt('a', 100))
    addDrop('room', dropAt('b', 200))
    const result = listDrops('room', 0)
    expect(result).toHaveLength(2)
  })

  it('filters drops created after the given timestamp', () => {
    addDrop('room', dropAt('early', 100))
    addDrop('room', dropAt('mid', 500))
    addDrop('room', dropAt('late', 1000))
    const result = listDrops('room', 500)
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('late')
  })

  it('returns empty array when no drops are newer than since', () => {
    addDrop('room', dropAt('old', 100))
    expect(listDrops('room', 200)).toEqual([])
  })
})
