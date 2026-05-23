import React, { useState, useEffect } from 'react';
import { Users, Info, Copy, QrCode, ChevronDown, ChevronUp } from 'lucide-react';
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PeerMetadata } from "@/lib/sessionStore";
import QRCode from "react-qr-code";

interface MemberListProps {
    connected: boolean;
    peerId: string;
    sessionId: string;
    senderName: string;
    peers: PeerMetadata[];
}

const MemberList = ({ connected, peerId, sessionId, senderName, peers }: MemberListProps) => {
    const [showQr, setShowQr] = useState(false);
    const [sessionUrl, setSessionUrl] = useState('');

    useEffect(() => {
        setSessionUrl(`${window.location.origin}/session/${sessionId}`);
    }, [sessionId]);

    const copyLink = () => {
        navigator.clipboard.writeText(sessionUrl);
        alert("Session link copied!");
    };

    return (
        <div className="w-72 flex flex-col h-full bg-transparent overflow-y-auto">
            {/* Session Info Section */}
            <div className="p-6 border-b border-black/10">
                <div className="flex items-center gap-2 mb-4 text-gray-700">
                    <Info size={18} />
                    <h2 className="font-bold text-sm uppercase tracking-wider">Session Info</h2>
                </div>

                <div className="bg-white/50 border border-gray-200 shadow-sm rounded-lg p-3 mb-4">
                    <div className="text-[10px] uppercase font-bold text-gray-500 mb-1 tracking-widest">ID</div>
                    <div className="text-[13px] font-mono text-[#1d1d1f] break-all">{sessionId}</div>
                </div>

                <div className="flex flex-col gap-2">
                    <Button
                        onClick={copyLink}
                        className="w-full flex items-center justify-center gap-2 bg-[#0051c3] hover:bg-[#0047ab] text-white py-5 rounded-md text-sm font-medium shadow-sm transition-colors"
                    >
                        <Copy size={16} />
                        Copy Link
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => setShowQr(prev => !prev)}
                        className="w-full flex items-center justify-center gap-2 bg-white/60 hover:bg-white text-[#1d1d1f] py-5 rounded-md text-sm font-medium shadow-sm transition-colors cursor-pointer"
                    >
                        <QrCode size={16} />
                        {showQr ? 'Hide' : 'Show'} QR Code
                        {showQr ? <ChevronUp size={14} className="ml-auto" /> : <ChevronDown size={14} className="ml-auto" />}
                    </Button>
                </div>

                {showQr && (
                    <div className="mt-4 relative p-3 rounded-xl bg-white border border-gray-100 shadow-sm w-full aspect-square flex items-center justify-center overflow-hidden group/qr">
                        <div className="absolute inset-0 bg-linear-to-tr from-[#0051c3]/5 to-transparent opacity-0 group-hover/qr:opacity-100 transition-opacity" />
                        <QRCode
                            className="w-full h-full relative z-10"
                            size={256}
                            value={sessionUrl}
                            viewBox="0 0 256 256"
                            fgColor="#1d1d1f"
                        />
                    </div>
                )}
            </div>

            {/* Members Section */}
            <div className="flex-1 p-6 pt-4">
                <div className="flex items-center gap-2 mb-4 text-gray-700">
                    <Users size={18} />
                    <h2 className="font-bold text-sm uppercase tracking-wider">Peers</h2>
                    <Badge variant="secondary" className="ml-auto bg-gray-200 font-bold px-1.5 py-0.5 text-[10px] rounded-full">
                        {peers.length + 1}
                    </Badge>
                </div>

                <div className="flex flex-col gap-3">
                    {/* Self */}
                    <div className="flex items-center gap-3 group">
                        <div className="relative">
                            <Avatar className="w-9 h-9 border border-gray-100 shadow-sm">
                                <AvatarFallback className="bg-linear-to-br from-[#0051c3]/80 to-indigo-600/80 text-white font-bold text-sm">
                                    {senderName.split(' ').map(w => w.charAt(0).toUpperCase()).join('')}
                                </AvatarFallback>
                            </Avatar>
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span className="text-[14px] font-semibold text-[#1d1d1f] truncate">{senderName}</span>
                            <span className="text-[11px] text-gray-500 font-medium uppercase tracking-tight">You</span>
                        </div>
                    </div>

                    {/* Peers List */}
                    {peers.length > 0 ? (
                        peers.map((peer) => (
                            <div key={peer.peerId} className="flex items-center gap-3">
                                <div className="relative">
                                    <Avatar className="w-9 h-9 border border-gray-100 shadow-sm">
                                        <AvatarFallback className="bg-blue-500 text-white font-bold text-sm">
                                            {peer.senderName.split(' ').map(w => w.charAt(0).toUpperCase()).join('')}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                                </div>
                                <div className="flex flex-col min-w-0">
                                    <span className="text-[14px] font-semibold text-[#1d1d1f] truncate">{peer.senderName}</span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex items-center gap-3 opacity-40 grayscale">
                            <Avatar className="w-9 h-9">
                                <AvatarFallback className="bg-gray-200 text-gray-500 font-bold text-sm">
                                    ?
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col min-w-0">
                                <span className="text-[14px] font-semibold text-gray-400">Waiting...</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MemberList;
