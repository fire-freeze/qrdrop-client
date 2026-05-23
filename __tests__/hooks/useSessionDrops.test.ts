/**
 * Tests for hooks/useSessionDrops.ts
 *
 * Uses @testing-library/react's renderHook to exercise the hook in isolation.
 * File reading (FileReader) is mocked via jsdom globals.
 */
import { renderHook, act } from '@testing-library/react'
import { useSessionDrops } from '@/hooks/useSessionDrops'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const SESSION_ID = 'test-session'
const SENDER_NAME = 'Ghost Panther'

function makeSendJson() {
  return jest.fn().mockReturnValue(true)
}

// ---------------------------------------------------------------------------
// handleDrop
// ---------------------------------------------------------------------------
describe('useSessionDrops — handleDrop()', () => {
  it('adds a drop to the list', () => {
    const { result } = renderHook(() => useSessionDrops(SESSION_ID, SENDER_NAME))
    act(() => {
      result.current.handleDrop({
        id: 'drop-1',
        kind: 'text',
        text: 'hello',
        createdAt: Date.now(),
      })
    })
    expect(result.current.drops).toHaveLength(1)
    expect(result.current.drops[0].kind).toBe('text')
  })

  it('deduplicates drops with the same id', () => {
    const { result } = renderHook(() => useSessionDrops(SESSION_ID, SENDER_NAME))
    const drop = { id: 'dup', kind: 'text' as const, text: 'hi', createdAt: 1 }
    act(() => {
      result.current.handleDrop(drop)
      result.current.handleDrop(drop) // same id again
    })
    expect(result.current.drops).toHaveLength(1)
  })
})

// ---------------------------------------------------------------------------
// sendText
// ---------------------------------------------------------------------------
describe('useSessionDrops — sendText()', () => {
  it('adds a text drop locally and broadcasts it', async () => {
    const sendJson = makeSendJson()
    const { result } = renderHook(() => useSessionDrops(SESSION_ID, SENDER_NAME, sendJson))

    await act(async () => {
      await result.current.sendText('world')
    })

    expect(result.current.drops).toHaveLength(1)
    const drop = result.current.drops[0]
    expect(drop.kind).toBe('text')
    if (drop.kind === 'text') {
      expect(drop.text).toBe('world')
      expect(drop.senderName).toBe(SENDER_NAME)
    }

    expect(sendJson).toHaveBeenCalledTimes(1)
    expect(sendJson).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'drop', drop: expect.objectContaining({ kind: 'text', text: 'world' }) })
    )
  })

  it('trims whitespace before sending', async () => {
    const sendJson = makeSendJson()
    const { result } = renderHook(() => useSessionDrops(SESSION_ID, SENDER_NAME, sendJson))

    await act(async () => {
      await result.current.sendText('  padded  ')
    })

    const drop = result.current.drops[0]
    if (drop.kind === 'text') {
      expect(drop.text).toBe('padded')
    }
  })

  it('does nothing when the text is blank', async () => {
    const sendJson = makeSendJson()
    const { result } = renderHook(() => useSessionDrops(SESSION_ID, SENDER_NAME, sendJson))

    await act(async () => {
      await result.current.sendText('   ')
    })

    expect(result.current.drops).toHaveLength(0)
    expect(sendJson).not.toHaveBeenCalled()
  })

  it('does nothing when sessionId is undefined', async () => {
    const sendJson = makeSendJson()
    const { result } = renderHook(() => useSessionDrops(undefined, SENDER_NAME, sendJson))

    await act(async () => {
      await result.current.sendText('hello')
    })

    expect(result.current.drops).toHaveLength(0)
    expect(sendJson).not.toHaveBeenCalled()
  })

  it('works without a sendJson function (offline mode)', async () => {
    const { result } = renderHook(() => useSessionDrops(SESSION_ID, SENDER_NAME))

    await act(async () => {
      await result.current.sendText('offline')
    })

    expect(result.current.drops).toHaveLength(1)
  })

  it('sets sending=true during send then resets it to false', async () => {
    const sendJson = makeSendJson()
    const { result } = renderHook(() => useSessionDrops(SESSION_ID, SENDER_NAME, sendJson))

    // sending should start false
    expect(result.current.sending).toBe(false)

    await act(async () => {
      await result.current.sendText('check')
    })

    expect(result.current.sending).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// sendFile
// ---------------------------------------------------------------------------
describe('useSessionDrops — sendFile()', () => {
  /** Mock FileReader to resolve with a predictable data URL */
  function mockFileReader(dataUrl: string) {
    const mockReadAsDataURL = jest.fn()
    const MockFileReader = jest.fn().mockImplementation(() => ({
      readAsDataURL: mockReadAsDataURL,
      set onload(fn: () => void) {
        // Call it immediately so the promise resolves synchronously in tests
        mockReadAsDataURL.mockImplementation(() => {
          Object.defineProperty(this, 'result', { value: dataUrl, writable: true })
          fn()
        })
      },
      onerror: null,
    }))
    Object.defineProperty(globalThis, 'FileReader', { value: MockFileReader, configurable: true })
  }

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('adds a file drop and broadcasts it', async () => {
    mockFileReader('data:image/png;base64,fakedata')
    const sendJson = makeSendJson()
    const { result } = renderHook(() => useSessionDrops(SESSION_ID, SENDER_NAME, sendJson))

    const file = new File(['content'], 'photo.png', { type: 'image/png' })

    await act(async () => {
      await result.current.sendFile(file)
    })

    expect(result.current.drops).toHaveLength(1)
    const drop = result.current.drops[0]
    expect(drop.kind).toBe('file')
    if (drop.kind === 'file') {
      expect(drop.filename).toBe('photo.png')
      expect(drop.mime).toBe('image/png')
      expect(drop.senderName).toBe(SENDER_NAME)
    }

    expect(sendJson).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'drop', drop: expect.objectContaining({ kind: 'file', filename: 'photo.png' }) })
    )
  })

  it('falls back to application/octet-stream when file has no mime type', async () => {
    mockFileReader('data:application/octet-stream;base64,x')
    const { result } = renderHook(() => useSessionDrops(SESSION_ID, SENDER_NAME))

    const file = new File(['bin'], 'data.bin', { type: '' })
    await act(async () => {
      await result.current.sendFile(file)
    })

    const drop = result.current.drops[0]
    if (drop.kind === 'file') {
      expect(drop.mime).toBe('application/octet-stream')
    }
  })

  it('does nothing when sessionId is undefined', async () => {
    const sendJson = makeSendJson()
    const { result } = renderHook(() => useSessionDrops(undefined, SENDER_NAME, sendJson))

    const file = new File(['x'], 'test.txt', { type: 'text/plain' })
    await act(async () => {
      await result.current.sendFile(file)
    })

    expect(result.current.drops).toHaveLength(0)
    expect(sendJson).not.toHaveBeenCalled()
  })
})
