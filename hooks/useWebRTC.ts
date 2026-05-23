import { useRef, useState, useCallback } from 'react';
import type { SignalingMessage } from '@/hooks/useWebsocket';

interface UseWebRTCProps {
    peerId: string;
    onMessage: (message: unknown) => void;
    onFile: (file: { name: string; type: string; data: ArrayBuffer }) => void;
    sendSignal: (msg: SignalingMessage) => boolean;
}

export const useWebRTC = ({ peerId, onMessage, onFile, sendSignal }: UseWebRTCProps) => {
    const [connected, setConnected] = useState(false);
    const pcRef = useRef<RTCPeerConnection | null>(null);
    const dcRef = useRef<RTCDataChannel | null>(null);
    const [remotePeerId, setRemotePeerId] = useState<string | null>(null);
    const makingOffer = useRef(false);
    const ignoreOffer = useRef(false);
    
    // One peer is "polite" and will back off during collisions.
    const isPolite = remotePeerId ? peerId < remotePeerId : false;


    const sendOffer = useCallback((sdp: RTCSessionDescriptionInit, targetPeerId?: string) => {
        sendSignal({ type: "offer", peerId, targetPeerId, sdp });
    }, [peerId, sendSignal]);

    const sendAnswer = useCallback((sdp: RTCSessionDescriptionInit, targetPeerId?: string) => {
        sendSignal({ type: "answer", peerId, targetPeerId, sdp });
    }, [peerId, sendSignal]);

    const sendCandidate = useCallback((candidate: RTCIceCandidateInit, targetPeerId?: string) => {
        sendSignal({ type: "ice-candidate", peerId, targetPeerId, candidate });
    }, [peerId, sendSignal]);

    const setupDataChannel = useCallback((channel: RTCDataChannel) => {
        dcRef.current = channel;
        channel.onopen = () => {
            console.log("[qrdrop] DataChannel opened");
            setConnected(true);
        };
        channel.onclose = () => {
            console.log("[qrdrop] DataChannel closed");
            setConnected(false);
        };
        channel.onmessage = (event) => {
            const data = event.data;
            if (typeof data === 'string') {
                try {
                    const parsed = JSON.parse(data);
                    onMessage(parsed);
                } catch {
                    onMessage(data);
                }
            } else if (data instanceof ArrayBuffer) {
                // Handle file transfer (simplified)
                // In a real app, you'd send file metadata first
                onFile({ name: 'received_file', type: 'application/octet-stream', data });
            }
        };
    }, [onMessage, onFile]);

    const createPeerConnection = useCallback(() => {
        const pc = new RTCPeerConnection({
            iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
        });

        pc.onicecandidate = (event) => {
            if (event.candidate) {
                sendCandidate(event.candidate.toJSON(), remotePeerId || undefined);
            }
        };

        pc.ondatachannel = (event) => {
            setupDataChannel(event.channel);
        };

        pcRef.current = pc;
        return pc;
    }, [remotePeerId, sendCandidate, setupDataChannel]);

    const candidateQueue = useRef<RTCIceCandidateInit[]>([]);

    const handleSignal = useCallback(async (signal: SignalingMessage) => {
        if (signal.type === "hello") {
            if (signal.peerId === peerId) return;
            setRemotePeerId(signal.peerId);
            return;
        }

        if (signal.type === "drop" || signal.type === "sync-peers") return;

        if (signal.peerId === peerId) return;
        if ("targetPeerId" in signal && signal.targetPeerId && signal.targetPeerId !== peerId) return;

        setRemotePeerId(signal.peerId);

        try {
            const pc = pcRef.current || createPeerConnection();
            
            if (signal.type === 'offer') {
                const politeForThisPeer = peerId < signal.peerId;
                const description = new RTCSessionDescription(signal.sdp);
                const offerCollision = makingOffer.current || pc.signalingState !== "stable";
                
                ignoreOffer.current = !politeForThisPeer && offerCollision;
                if (ignoreOffer.current) {
                    console.log("[qrdrop] Ignoring offer (impolite & collision)");
                    return;
                }

                if (offerCollision) {
                    console.log("[qrdrop] Collision detected, rolling back (polite)");
                    await pc.setLocalDescription({ type: "rollback" } as RTCSessionDescriptionInit);
                    await pc.setRemoteDescription(description);
                } else {
                    await pc.setRemoteDescription(description);
                }

                const answer = await pc.createAnswer();
                await pc.setLocalDescription(answer);
                sendAnswer(answer, signal.peerId);
                
                // Process queued candidates
                while (candidateQueue.current.length > 0) {
                    const cand = candidateQueue.current.shift();
                    if (cand) await pc.addIceCandidate(new RTCIceCandidate(cand));
                }
            } else if (signal.type === 'answer') {
                if (pc.signalingState === "have-local-offer") {
                    await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
                    // Process queued candidates
                    while (candidateQueue.current.length > 0) {
                        const cand = candidateQueue.current.shift();
                        if (cand) await pc.addIceCandidate(new RTCIceCandidate(cand));
                    }
                }
            } else if (signal.type === 'ice-candidate') {
                const cand = signal.candidate;
                try {
                    if (pc.remoteDescription) {
                        await pc.addIceCandidate(new RTCIceCandidate(cand));
                    } else {
                        candidateQueue.current.push(cand);
                    }
                } catch (err) {
                    if (!ignoreOffer.current) throw err;
                }
            }
        } catch (err) {
            console.error("[qrdrop] Signal processing error:", err);
        }
    }, [peerId, createPeerConnection, sendAnswer]);

    const initiateConnection = useCallback(async () => {
        const pc = createPeerConnection();
        const dc = pc.createDataChannel('chat');
        setupDataChannel(dc);

        try {
            makingOffer.current = true;
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            sendOffer(offer, remotePeerId || undefined);
        } catch (err) {
            console.error("[qrdrop] Create offer failed:", err);
        } finally {
            makingOffer.current = false;
        }
    }, [createPeerConnection, remotePeerId, sendOffer, setupDataChannel]);

    const sendMessage = useCallback((msg: unknown) => {
        if (dcRef.current && dcRef.current.readyState === 'open') {
            dcRef.current.send(JSON.stringify(msg));
        }
    }, []);

    const sendFile = useCallback((fileData: ArrayBuffer) => {
        if (dcRef.current && dcRef.current.readyState === 'open') {
            dcRef.current.send(fileData);
        }
    }, []);

    return {
        connected,
        initiateConnection,
        handleSignal,
        remotePeerId,
        sendMessage,
        sendFile
    };
};
