"use client"
import React, { useState, useEffect, useMemo, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { v4 as uuidv4 } from "uuid"
import QRCode from "react-qr-code"
import { Button } from "./ui/button"
import { Check, Copy, Hash, ArrowRight } from "lucide-react"
import { useWebsocketSignaling, type SignalingMessage } from "@/hooks/useWebsocket"
import { generatePeerName, generateRoomName } from "@/lib/utils"

const CopyButton = ({ sessionUrl }: { sessionUrl: string | undefined }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (!sessionUrl) return
    try {
      await navigator.clipboard.writeText(sessionUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  if (!sessionUrl) return null

  return (
    <Button
      variant={copied ? "default" : "secondary"}
      onClick={handleCopy}
      className={`w-full gap-2 transition-all ${copied ? "bg-green-600 hover:bg-green-700 border-none cursor-pointer" : ""}`}
    >
      {copied ? (
        <>
          <Check className="w-4 h-4" />
          <span>Copied!</span>
        </>
      ) : (
        <>
          <Copy className="w-4 h-4" />
          <span>Copy Session Link</span>
        </>
      )}
    </Button>
  )
}

const Qrbox = () => {
  const [customRoomName, setCustomRoomName] = useState<string>("")
  const [debouncedRoomName, setDebouncedRoomName] = useState<string>("")
  const [randomId, setRandomId] = useState<string>("")
  const [sessionUrl, setSessionUrl] = useState<string>()
  const router = useRouter()
  const redirectedRef = useRef(false)

  const peerId = useMemo(() => uuidv4(), [])
  const senderName = useMemo(() => generatePeerName(), [])

  useEffect(() => {
    setRandomId(generateRoomName())
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedRoomName(customRoomName), 500)
    return () => clearTimeout(timer)
  }, [customRoomName])

  const activeSessionId = randomId

  useEffect(() => {
    if (activeSessionId) {
        const url = new URL(`${window.location.origin}/session/${activeSessionId}`)
        if (customRoomName.trim()) {
            url.searchParams.set('name', customRoomName.trim())
        }
        setSessionUrl(url.toString())
    }
  }, [activeSessionId, customRoomName])

  const customRoomNameRef = useRef(customRoomName)
  useEffect(() => {
      customRoomNameRef.current = customRoomName
  }, [customRoomName])

  // Listen for another peer joining the WebSocket room
  const onSignalingMessage = useCallback(
    (msg: SignalingMessage) => {
      if (msg.type === "hello" && msg.peerId !== peerId && !redirectedRef.current && activeSessionId) {
        redirectedRef.current = true
        
        const name = customRoomNameRef.current.trim()
        const search = name ? `?name=${encodeURIComponent(name)}` : ''
        router.push(`/session/${activeSessionId}${search}`)
      }
    },
    [peerId, activeSessionId, router]
  )

  useWebsocketSignaling({
    roomId: activeSessionId,
    peerId,
    senderName,
    onMessage: onSignalingMessage,
  })

  const handleJoin = () => {
      if (!redirectedRef.current && activeSessionId) {
          redirectedRef.current = true
          const url = new URL(`${window.location.origin}/session/${activeSessionId}`)
          if (customRoomName.trim()) {
              url.searchParams.set('name', customRoomName.trim())
          }
          router.push(url.pathname + url.search)
      }
  }

  return (
    <div className="group relative flex flex-col justify-center items-center gap-4 p-5 w-full max-w-[20rem] rounded-2xl bg-white/70 backdrop-blur-xl border border-gray-200 shadow-md transition-all hover:shadow-lg hover:border-[#0051c3]/30">
      
      <div className="w-full">
         <div className="flex items-center bg-gray-100/50 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:bg-white focus-within:border-[#0051c3]/40 focus-within:shadow-sm transition-all duration-300">
             <Hash size={16} className="text-[#0051c3] shrink-0" />
             <input
                 type="text"
                 placeholder="Name your room..."
                 value={customRoomName}
                 onChange={(e) => setCustomRoomName(e.target.value.replace(/[^a-zA-Z0-9-]/g, '').toLowerCase())}
                 className="ml-2 w-full bg-transparent border-none outline-none text-[14px] text-[#1d1d1f] font-medium placeholder-gray-400"
             />
         </div>
      </div>

      <div className="relative p-3 rounded-xl bg-white border border-gray-100 shadow-sm w-full aspect-square flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-tr from-[#0051c3]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        {sessionUrl && (
          <QRCode
            className="w-full h-full relative z-10 cursor-pointer"
            size={256}
            value={sessionUrl}
            viewBox={`0 0 256 256`}
            fgColor="#1d1d1f"
            onClick={handleJoin}
          />
        )}
      </div>
      
      <div className="w-full flex flex-col gap-2">
        <CopyButton sessionUrl={sessionUrl} />
        
        <Button 
          onClick={handleJoin}
          className="w-full bg-[#0051c3] hover:bg-[#0047ab] text-white font-medium flex items-center justify-center gap-2"
        >
          <span>Join Room</span>
          <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  )
}

export default Qrbox

