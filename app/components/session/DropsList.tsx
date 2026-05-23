import React, { useEffect, useRef, useState } from 'react';
import { Drop, PeerMetadata } from '@/lib/sessionStore';
import DropItem from './DropItem';
import { MessageSquareShare, Copy, QrCode, Check, X, Users, Hash, Search } from 'lucide-react';
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import QRCode from 'react-qr-code';

interface DropsListProps {
    drops: Drop[];
    senderName: string;
    peers: PeerMetadata[];
    sessionId: string;
    roomName?: string;
}

const DropsList = ({ drops, senderName, peers, sessionId, roomName }: DropsListProps) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [showSearch, setShowSearch] = useState(false); // Mobile search toggle
    const [showMobileQr, setShowMobileQr] = useState(false);
    const [showMobilePeers, setShowMobilePeers] = useState(false);
    const [copied, setCopied] = useState(false);
    const [sessionUrl, setSessionUrl] = useState('');
    const scrollBottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setSessionUrl(`${window.location.origin}/session/${sessionId}`);
    }, [sessionId]);

    // Filter out signals and apply search term if present
    const displayDrops = drops.filter(d => {
        if (d.kind === 'signal') return false;
        if (!searchTerm.trim()) return true;
        
        const term = searchTerm.toLowerCase();
        if (d.kind === 'text') {
            return d.text?.toLowerCase().includes(term);
        }
        if (d.kind === 'file') {
            return d.filename?.toLowerCase().includes(term);
        }
        return false;
    });

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(sessionUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    // Auto-scroll to bottom
    useEffect(() => {
        scrollBottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, [displayDrops.length]);

    return (
        <>
            <div className="flex-1 flex flex-col bg-transparent overflow-hidden min-h-0">
                {/* Header Area */}
                <div className="border-b border-gray-200 z-10 shrink-0 backdrop-blur-md bg-white/70">
                    <div className="h-16 md:h-16 flex items-center px-4 md:px-8 gap-3">
                        <Hash size={20} className="text-[#0051c3]" />
                        <div className="flex flex-col min-w-0">
                            <span className="font-bold text-[#1d1d1f] text-[15px] md:text-base truncate">{roomName || sessionId}</span>
                        </div>

                        <div className="ml-auto flex items-center gap-1 md:gap-4">
                            {/* Desktop Search Bar */}
                            <div className="hidden md:flex relative group/search max-w-[180px] lg:max-w-xs transition-all duration-300">
                                <div className={`flex items-center w-full bg-gray-100/50 backdrop-blur-md border border-gray-200/50 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#0051c3]/40 focus-within:shadow-sm transition-all duration-300`}>
                                    <Search size={14} className="text-gray-400 shrink-0" />
                                    <input
                                        type="text"
                                        placeholder="Find drops..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="ml-2 w-full bg-transparent border-none outline-none text-[13px] text-[#1d1d1f] placeholder-gray-400 placeholder:font-medium"
                                    />
                                    {searchTerm && (
                                        <button 
                                            onClick={() => setSearchTerm('')}
                                            className="ml-1 text-gray-400 hover:text-gray-600 transition-colors"
                                        >
                                            <X size={12} />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Mobile Search Toggle */}
                            <div className="md:hidden flex items-center relative">
                                {showSearch ? (
                                    <div className="flex items-center bg-gray-100/80 backdrop-blur-sm rounded-xl px-3 py-1.5 border border-[#0051c3]/20 animate-in fade-in slide-in-from-right-2 duration-200">
                                         <Search size={14} className="text-[#0051c3]" />
                                         <input
                                             autoFocus
                                             type="text"
                                             placeholder="Search..."
                                             value={searchTerm}
                                             onChange={(e) => setSearchTerm(e.target.value)}
                                             className="ml-2 w-24 bg-transparent border-none outline-none text-[13px] text-[#1d1d1f]"
                                         />
                                         <button 
                                            onClick={() => {
                                                setSearchTerm('');
                                                setShowSearch(false);
                                            }}
                                            className="ml-1 p-0.5 text-gray-400 hover:text-gray-600"
                                         >
                                            <X size={14} />
                                         </button>
                                    </div>
                                ) : (
                                    <button 
                                        onClick={() => setShowSearch(true)}
                                        className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100 hover:text-[#0051c3] transition-all"
                                        aria-label="Toggle search"
                                    >
                                        <Search size={18} />
                                    </button>
                                )}
                            </div>

                            {/* Mobile-only action buttons */}
                            <button
                                onClick={handleCopyLink}
                                className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-900 active:scale-95 transition-all duration-200"
                                aria-label="Copy session link"
                            >
                                {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
                            </button>
                            <button
                                onClick={() => setShowMobileQr(true)}
                                className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-900 active:scale-95 transition-all duration-200"
                                aria-label="Show QR code"
                            >
                                <QrCode size={18} />
                            </button>

                            {/* Peer avatars — tappable on mobile to open sidebar */}
                            <button
                                onClick={() => setShowMobilePeers(true)}
                                className="md:hidden flex items-center gap-1.5 h-9 pl-1 pr-2.5 rounded-xl border transition-all duration-200 active:scale-95 bg-white/60 border-gray-200 hover:bg-[#0051c3] hover:border-[#0051c3] hover:text-white group/peers"
                                aria-label="Show peers"
                            >
                                <div className="flex -space-x-1.5">
                                    <Avatar className="w-6 h-6 border-2 border-white">
                                        <AvatarFallback className="text-[9px] font-bold bg-[#0051c3] text-white">ME</AvatarFallback>
                                    </Avatar>
                                    {peers.slice(0, 2).map((peer) => (
                                        <Avatar key={peer.peerId} className="w-6 h-6 border-2 border-white">
                                            <AvatarFallback className="text-[9px] font-bold bg-blue-500 text-white">
                                                {peer.senderName.split(' ').map(w => w.charAt(0).toUpperCase()).join('')}
                                            </AvatarFallback>
                                        </Avatar>
                                    ))}
                                </div>
                                <span className="text-[11px] font-semibold tabular-nums text-gray-500 group-hover/peers:text-white">{peers.length + 1}</span>
                            </button>

                            {/* Desktop peer avatars */}
                            <div className="hidden md:flex -space-x-2">
                                <Avatar className="w-7 h-7 border-2 border-white">
                                    <AvatarFallback className="bg-[#0051c3] text-[10px] text-white font-bold">ME</AvatarFallback>
                                </Avatar>
                                {peers.map((peer) => (
                                    <Avatar key={peer.peerId} className="w-7 h-7 border-2 border-white">
                                        <AvatarFallback className="bg-blue-500 text-[10px] text-white font-bold">
                                            {peer.senderName.split(' ').map(w => w.charAt(0).toUpperCase()).join('')}
                                        </AvatarFallback>
                                    </Avatar>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Message Area */}
                <ScrollArea className="flex-1 w-full min-h-0">
                    <div className="flex flex-col min-h-full">
                        <div className="px-4 pt-4">
                            {displayDrops.map((d) => (
                                <DropItem key={d.id} drop={d} isSelf={d.senderName === senderName} />
                            ))}
                        </div>
                        <div ref={scrollBottomRef} className="h-6 shrink-0" />
                    </div>
                </ScrollArea>
            </div>

            {/* ===== Mobile QR Code Modal ===== */}
            <div
                className={`md:hidden fixed inset-0 z-50 flex items-center justify-center transition-all duration-300 ${showMobileQr ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
            >
                {/* Backdrop */}
                <div
                    className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    onClick={() => setShowMobileQr(false)}
                />
                {/* Modal Card */}
                <div
                    className={`relative z-10 w-[85vw] max-w-sm bg-white/90 backdrop-blur-xl border border-gray-200 rounded-2xl shadow-2xl p-6 transition-all duration-300 ${showMobileQr ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
                        }`}
                >
                    <button
                        onClick={() => setShowMobileQr(false)}
                        className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors"
                        aria-label="Close QR code"
                    >
                        <X size={16} />
                    </button>

                    <div className="flex flex-col items-center gap-4">
                        <div className="text-center">
                            <h3 className="text-base font-bold text-[#1d1d1f] mb-1">Scan to Join</h3>
                            <p className="text-[11px] text-gray-400 font-mono break-all leading-relaxed px-2">{sessionUrl}</p>
                        </div>

                        <div className="relative p-4 rounded-2xl bg-white border border-gray-100 shadow-sm w-full aspect-square max-w-[220px] flex items-center justify-center overflow-hidden">
                            <div className="absolute inset-0 bg-linear-to-tr from-[#0051c3]/5 to-transparent" />
                            {sessionUrl && (
                                <QRCode
                                    className="w-full h-full relative z-10"
                                    size={256}
                                    value={sessionUrl}
                                    viewBox="0 0 256 256"
                                    fgColor="#1d1d1f"
                                />
                            )}
                        </div>

                        <button
                            onClick={handleCopyLink}
                            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#0051c3] hover:bg-[#0047ab] text-white text-sm font-medium shadow-sm transition-colors active:scale-[0.98]"
                        >
                            {copied ? (
                                <><Check size={16} /> Copied!</>
                            ) : (
                                <><Copy size={16} /> Copy Session Link</>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* ===== Mobile Peers Sidebar ===== */}
            <div
                className={`md:hidden fixed inset-0 z-50 transition-all duration-300 ${showMobilePeers ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
            >
                {/* Backdrop */}
                <div
                    className="absolute inset-0 bg-black/30 backdrop-blur-sm"
                    onClick={() => setShowMobilePeers(false)}
                />
                {/* Sidebar */}
                <div
                    className={`absolute top-0 right-0 h-full w-60 max-w-[75vw] bg-white border-l border-gray-200 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${showMobilePeers ? 'translate-x-0' : 'translate-x-full'
                        }`}
                >
                    {/* Sidebar Header */}
                    <div className="p-6 border-b border-black/10 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Users size={18} className="text-gray-600" />
                            <h2 className="font-bold text-sm uppercase tracking-wider text-gray-700">Peers</h2>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-white bg-[#0051c3] rounded-full px-2 py-0.5 leading-none">{peers.length + 1}</span>
                        </div>
                    </div>

                    {/* Peers List */}
                    <div className="flex-1 overflow-y-auto p-4">
                        <div className="flex flex-col gap-3.5">
                            {/* Self */}
                            <div className="flex items-center gap-3">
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
                                    <span className="text-[11px] text-gray-400 font-medium uppercase tracking-tight">You</span>
                                </div>
                            </div>

                            {/* Divider */}
                            {peers.length > 0 && <div className="border-t border-gray-100" />}

                            {/* Other peers */}
                            {peers.length > 0 ? (
                                peers.map((peer) => (
                                    <div key={peer.peerId} className="flex items-center gap-2.5">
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
                                <div className="flex items-center gap-3 opacity-40">
                                    <Avatar className="w-9 h-9">
                                        <AvatarFallback className="bg-gray-200 text-gray-500 font-bold text-sm">?</AvatarFallback>
                                    </Avatar>
                                    <span className="text-[13px] font-semibold text-gray-400">Waiting for peers...</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default DropsList;
