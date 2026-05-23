"use client"
import React, { useCallback } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { useSessionDrops } from '@/hooks/useSessionDrops'
import { useWebRTC } from '@/hooks/useWebRTC'
import { useWebsocketSignaling, type SignalingMessage } from '@/hooks/useWebsocket'
import MemberList from '@/app/components/session/MemberList'
import ChatInput from '@/app/components/session/ChatInput'
import DropsList from '@/app/components/session/DropsList'
import { v4 as uuidv4 } from 'uuid'
import { generatePeerName } from '@/lib/utils'
import { PeerMetadata } from '@/lib/sessionStore'


const SessionPage = () => {
    const params = useParams<{ id: string }>()
    const searchParams = useSearchParams()
    const sessionId = params?.id
    const roomName = searchParams?.get('name') || undefined
    const peerId = React.useMemo(() => uuidv4(), [])
    const senderName = React.useMemo(() => generatePeerName(), [])
    const [peers, setPeers] = React.useState<Map<string, PeerMetadata>>(new Map())

    const onMessage = useCallback((msg: unknown) => {
        console.log("[qrdrop] WebRTC Message:", msg);
    }, []);

    const onFile = useCallback((file: { name: string; type: string; data: ArrayBuffer }) => {
        console.log("[qrdrop] WebRTC File:", file);
    }, []);

    const initiatingRef = React.useRef(false)
    const sendJsonRef = React.useRef<((msg: SignalingMessage) => boolean) | null>(null)
    const handleSignalRef = React.useRef<(msg: SignalingMessage) => void>(() => { })
    const initiateConnectionRef = React.useRef<() => void>(() => { })
    const connectedRef = React.useRef(false)

    const sendSignal = useCallback((msg: SignalingMessage) => {
        const fn = sendJsonRef.current
        return fn ? fn(msg) : false
    }, [])

    const { handleSignal, connected, initiateConnection, sendMessage } = useWebRTC({
        onMessage,
        onFile,
        peerId,
        sendSignal
    });

    React.useEffect(() => {
        handleSignalRef.current = handleSignal
        initiateConnectionRef.current = initiateConnection
        connectedRef.current = connected
    }, [handleSignal, initiateConnection, connected])

    const { sendJson } = useWebsocketSignaling({
        roomId: sessionId,
        peerId,
        senderName,
        onMessage: (msg) => {
            if (msg.type === "drop") {
                handleDrop(msg.drop)
                return
            }
            if (msg.type === "sync-peers") {
                setPeers(() => {
                    const next = new Map<string, PeerMetadata>();
                    msg.peers.forEach(p => next.set(p.peerId, p));
                    return next;
                });
                return;
            }
            if (msg.type === "peer-joined") {
                setPeers(prev => new Map(prev).set(msg.peerId, { peerId: msg.peerId, senderName: msg.senderName }));
                return;
            }
            if (msg.type === "peer-left") {
                setPeers(prev => {
                    const next = new Map(prev);
                    next.delete(msg.peerId);
                    return next;
                });
                return;
            }
            if (msg.type === "hello") {
                if (msg.peerId === peerId) return
                if (msg.senderName) {
                    setPeers(prev => new Map(prev).set(msg.peerId, { peerId: msg.peerId, senderName: msg.senderName! }));
                }
                if (!connectedRef.current && !initiatingRef.current && msg.peerId < peerId) {
                    initiatingRef.current = true
                    initiateConnectionRef.current()
                    setTimeout(() => { initiatingRef.current = false }, 10000)
                }
                handleSignalRef.current(msg)
                return
            }
            handleSignalRef.current(msg)
        },
    })

    React.useEffect(() => {
        sendJsonRef.current = sendJson
    }, [sendJson])

    const { drops, sending, sendText, sendFile, handleDrop } = useSessionDrops(
        sessionId,
        senderName,
        React.useCallback((msg: SignalingMessage) => sendJsonRef.current?.(msg) ?? false, [])
    );

    if (!sessionId) return null;

    return (
        <div className="fixed inset-0 h-dvh w-full flex bg-transparent overflow-hidden text-[#1d1d1f] font-sans overscroll-none">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-[#0051c3]/5 blur-[120px] animate-pulse" />
                <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-indigo-500/5 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col min-w-0 min-h-0 h-full relative z-10 overflow-hidden">
                <DropsList drops={drops} senderName={senderName} peers={Array.from(peers.values())} sessionId={sessionId} roomName={roomName} />

                <div className="px-4 md:px-6 pb-4 md:pb-6 bg-transparent shrink-0">
                    <ChatInput
                        onSendText={async (text) => {
                            await sendText(text);
                        }}
                        onSendFile={sendFile}
                        disabled={sending}
                    />
                </div>
            </div>

            {/* Right Side Pane (Member List & Session Info) */}
            <div className="hidden md:flex shrink-0 relative z-10 bg-white/60 backdrop-blur-xl border-l border-gray-200">
                <MemberList
                    connected={connected}
                    peerId={peerId}
                    sessionId={sessionId}
                    senderName={senderName}
                    peers={Array.from(peers.values())}
                />
            </div>
        </div>
    )
}

export default SessionPage
