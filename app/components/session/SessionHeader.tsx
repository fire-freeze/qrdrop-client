import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface SessionHeaderProps {
    sessionId: string;
}

const SessionHeader = ({ sessionId }: SessionHeaderProps) => {
    const router = useRouter();
    const [currentUrl, setCurrentUrl] = useState('');

    useEffect(() => {
        setCurrentUrl(window.location.href);
    }, []);

    return (
        <div className="flex items-center justify-between gap-4">
            <div>
                <div className="text-2xl font-bold font-sans">Session {sessionId}</div>
                <div className="text-xs text-white/60 break-all">{currentUrl}</div>
            </div>
            <button
                className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-sm transition-colors"
                onClick={() => router.push("/")}
            >
                New session
            </button>
        </div>
    );
};

export default SessionHeader;
