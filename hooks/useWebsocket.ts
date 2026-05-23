import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { Drop } from "@/lib/sessionStore"

export type SignalingMessage =
  | { type: "hello"; peerId: string; senderName?: string }
  | { type: "peer-joined"; peerId: string; senderName: string }
  | { type: "peer-left"; peerId: string }
  | { type: "sync-peers"; peers: { peerId: string; senderName: string }[] }
  | { type: "offer"; peerId: string; targetPeerId?: string; sdp: RTCSessionDescriptionInit }
  | { type: "answer"; peerId: string; targetPeerId?: string; sdp: RTCSessionDescriptionInit }
  | { type: "ice-candidate"; peerId: string; targetPeerId?: string; candidate: RTCIceCandidateInit }
  | { type: "drop"; drop: Drop }

type WsStatus = "idle" | "connecting" | "open" | "closed" | "error"

async function getWorkerUrl(): Promise<string | null> {
  const direct = process.env.NEXT_PUBLIC_WORKER_URL
  if (direct && typeof direct === "string") return direct

  try {
    const res = await fetch("/api/config", { method: "GET" })
    if (!res.ok) return null
    const data = (await res.json()) as { workerUrl?: string | null; publicWorkerUrl?: string | null }
    return data.publicWorkerUrl ?? data.workerUrl ?? null
  } catch {
    return null
  }
}

function joinUrl(baseUrl: string, path: string) {
  const trimmedBase = baseUrl.replace(/\/+$/, "")
  const trimmedPath = path.replace(/^\/+/, "")
  return `${trimmedBase}/${trimmedPath}`
}

export function useWebsocketSignaling(opts: {
  roomId: string | undefined
  peerId: string
  senderName: string
  onMessage: (msg: SignalingMessage) => void
}) {
  const { roomId, peerId, senderName, onMessage } = opts
  const [status, setStatus] = useState<WsStatus>("idle")
  const wsRef = useRef<WebSocket | null>(null)
  const onMessageRef = useRef(onMessage)
  const peerIdRef = useRef(peerId)
  const senderNameRef = useRef(senderName)

  useEffect(() => {
    onMessageRef.current = onMessage
  }, [onMessage])

  useEffect(() => {
    peerIdRef.current = peerId
  }, [peerId])

  useEffect(() => {
    senderNameRef.current = senderName
  }, [senderName])

  const canConnect = useMemo(() => Boolean(roomId), [roomId])

  useEffect(() => {
    if (!canConnect || !roomId) return

    let cancelled = false
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null

    const connect = async () => {
      setStatus("connecting")
      const workerUrl = process.env.NEXT_PUBLIC_WORKER_URL
      if (cancelled) return
      if (!workerUrl) {
        setStatus("error")
        return
      }

      let wsUrlRaw = joinUrl(workerUrl, `room/${encodeURIComponent(roomId)}`)

      // Convert http/https to ws/wss natively matching the current window's secure context
      if (wsUrlRaw.startsWith("http://") || wsUrlRaw.startsWith("https://")) {
        try {
          const urlObj = new URL(wsUrlRaw);
          urlObj.protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
          wsUrlRaw = urlObj.toString();
        } catch {
          // ignore parsing error 
        }
      }

      const ws = new WebSocket(wsUrlRaw)
      wsRef.current = ws
      console.log(wsUrlRaw)
      ws.onopen = () => {
        if (cancelled) return
        setStatus("open")
        try {
          ws.send(JSON.stringify({ type: "hello", peerId: peerIdRef.current, senderName: senderNameRef.current } satisfies SignalingMessage))
        } catch {
          // ignore
        }
      }

      ws.onmessage = (event) => {
        if (cancelled) return
        if (typeof event.data !== "string") return
        try {
          const parsed = JSON.parse(event.data) as SignalingMessage
          if (!parsed || typeof parsed !== "object") return
          if (!("type" in parsed)) return
          onMessageRef.current(parsed)
        } catch {
          // ignore
        }
      }

      ws.onerror = () => {
        if (cancelled) return
        setStatus("error")
      }

      ws.onclose = () => {
        if (cancelled) return
        setStatus("closed")
        reconnectTimer = setTimeout(() => {
          if (!cancelled) connect()
        }, 800)
      }
    }

    connect()

    return () => {
      cancelled = true
      if (reconnectTimer) clearTimeout(reconnectTimer)
      const ws = wsRef.current
      wsRef.current = null
      try {
        ws?.close()
      } catch {
        // ignore
      }
    }
  }, [canConnect, roomId])

  const sendJson = useCallback((msg: SignalingMessage) => {
    const ws = wsRef.current
    if (!ws || ws.readyState !== WebSocket.OPEN) return false
    try {
      ws.send(JSON.stringify(msg))
      return true
    } catch {
      return false
    }
  }, [])

  return { status, sendJson }
}

