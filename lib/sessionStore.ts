import { v4 as uuidv4 } from 'uuid';

export type PeerMetadata = {
    peerId: string;
    senderName: string;
    connected?: boolean;
}

export type Drop =
  | {
      id: string
      kind: "text"
      text: string
      senderName?: string
      createdAt: number
    }
  | {
      id: string
      kind: "file"
      filename: string
      mime: string
      dataUrl: string
      senderName?: string
      createdAt: number
    }
  | {
      id: string
      kind: "signal"
      sender: string
      target?: string
      signalType: "offer" | "answer" | "candidate"
      data: string
      senderName?: string
      createdAt: number
    }

export type Session = {
  id: string
  createdAt: number
  updatedAt: number
  drops: Drop[]
}

type Store = {
  sessions: Map<string, Session>
}

function getStore(): Store {
  const g = globalThis as unknown as { __qrdropStore?: Store }
  if (!g.__qrdropStore) {
    g.__qrdropStore = { sessions: new Map() }
  }
  return g.__qrdropStore
}

export function ensureSession(id: string): Session {
  const store = getStore()
  const existing = store.sessions.get(id)
  const now = Date.now()
  if (existing) {
    existing.updatedAt = now
    return existing
  }
  const created: Session = { id, createdAt: now, updatedAt: now, drops: [] }
  store.sessions.set(id, created)
  return created
}

export function addDrop(sessionId: string, drop: Drop): Session {
  const session = ensureSession(sessionId)
  session.drops.push(drop)
  session.updatedAt = Date.now()
  return session
}

export function listDrops(sessionId: string, since: number): Drop[] {
  const store = getStore()
  const session = store.sessions.get(sessionId)
  if (!session) return []
  return session.drops.filter((d) => d.createdAt > since)
}

