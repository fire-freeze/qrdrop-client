import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Drop } from '@/lib/sessionStore';
import type { SignalingMessage } from '@/hooks/useWebsocket';

export const useSessionDrops = (sessionId: string | undefined, senderName: string, sendJson?: (msg: SignalingMessage) => boolean) => {
    const [drops, setDrops] = useState<Drop[]>([]);
    const [sending, setSending] = useState(false);

    const handleDrop = useCallback((drop: Drop) => {
        setDrops((prev) => {
            const existingIds = new Set(prev.map(d => d.id));
            if (!existingIds.has(drop.id)) {
                return [...prev, drop];
            }
            return prev;
        });
    }, []);

    const sendText = useCallback(async (text: string) => {
        if (!sessionId) {
            console.warn("[qrdrop] sendText called without sessionId");
            return;
        }
        const trimmed = text.trim();
        if (!trimmed) return;
        
        setSending(true);
        try {
            const drop: Drop = { id: uuidv4(), kind: "text", text: trimmed, senderName, createdAt: Date.now() };
            handleDrop(drop);
            if (sendJson) {
                sendJson({ type: "drop", drop });
            }
        } catch (err) {
            console.error("[qrdrop] sendText failed:", err);
        } finally {
            setSending(false);
        }
    }, [sessionId, sendJson, handleDrop]);

    const sendFile = useCallback(async (file: File) => {
        if (!sessionId) {
            console.warn("[qrdrop] sendFile called without sessionId");
            return;
        }
        
        setSending(true);
        try {
            const dataUrl = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(String(reader.result ?? ""));
                reader.onerror = () => reject(new Error("read failed"));
                reader.readAsDataURL(file);
            });
            
            const drop: Drop = {
                id: uuidv4(),
                kind: "file",
                filename: file.name,
                mime: file.type || "application/octet-stream",
                dataUrl,
                senderName,
                createdAt: Date.now(),
            };
            
            handleDrop(drop);
            if (sendJson) {
                sendJson({ type: "drop", drop });
            }
        } catch (err) {
            console.error("[qrdrop] sendFile failed:", err);
        } finally {
            setSending(false);
        }
    }, [sessionId, sendJson, handleDrop]);

    return {
        drops,
        sending,
        sendText,
        sendFile,
        handleDrop
    };
};
