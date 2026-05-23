import React from 'react';
import { Drop } from '@/lib/sessionStore';
import { FileIcon, Download } from 'lucide-react';
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface DropItemProps {
    drop: Drop;
    isSelf: boolean;
}

const DropItem = ({ drop, isSelf }: DropItemProps) => {
    const time = new Date(drop.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Default values if no sender name
    const senderName = drop.senderName || (drop.kind === 'file' ? 'FileDropper' : 'TextDropper');
    const initials = senderName.split(' ').map(w => w.charAt(0).toUpperCase()).join('').substring(0, 2);

    return (
        <div className={`group flex items-end gap-2 px-2 py-1 leading-relaxed rounded-xl mb-3 ${isSelf ? 'flex-row-reverse' : 'flex-row'}`}>
            {/* Avatar */}
            {!isSelf && (
                <Avatar className="mb-0.5 shadow-sm border border-gray-200 w-8 h-8 shrink-0">
                    <AvatarFallback className="bg-blue-500 text-white font-bold text-xs">
                        {initials}
                    </AvatarFallback>
                </Avatar>
            )}

            {/* Content */}
            <div className={`flex flex-col min-w-0 max-w-[85%] md:max-w-[70%] ${isSelf ? 'items-end' : 'items-start'}`}>
                {/* Name */}
                {!isSelf && (
                    <div className="mb-1 px-2">
                        <span className="font-semibold text-gray-700 text-[13px] truncate max-w-[150px] block">
                            {senderName}
                        </span>
                    </div>
                )}

                {/* Bubble */}
                {drop.kind === 'text' ? (
                    <div className={`relative px-3.5 py-2 text-[15px] shadow-sm flex flex-col min-w-[60px]
                        ${isSelf 
                            ? 'bg-[#0051c3] text-white rounded-2xl rounded-br-sm' 
                            : 'bg-white border border-gray-100 text-[#1d1d1f] rounded-2xl rounded-bl-sm'
                        }`}
                    >
                        <div className="whitespace-pre-wrap wrap-break-word leading-relaxed">
                            {drop.text}
                        </div>
                        <div className={`text-[10px] self-end mt-1 -mb-0.5 ${isSelf ? 'text-white/70' : 'text-gray-400'}`}>
                            {time}
                        </div>
                    </div>
                ) : drop.kind === 'file' ? (
                    <div className={`relative flex flex-col gap-2 p-3 shadow-sm group/file transition-all duration-300 w-full sm:w-80
                        ${isSelf 
                            ? 'bg-[#0051c3] border border-[#0047ab] rounded-2xl rounded-br-sm' 
                            : 'bg-white border border-gray-200 rounded-2xl rounded-bl-sm hover:border-[#0051c3]/30'
                        }`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0
                                ${isSelf ? 'bg-white/20 text-white' : 'bg-[#0051c3]/10 text-[#0051c3]'}`}>
                                <FileIcon size={20} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className={`text-[14px] font-semibold truncate cursor-pointer hover:underline
                                    ${isSelf ? 'text-white' : 'text-[#0051c3]'}`}>
                                    {drop.filename}
                                </div>
                            </div>
                            <a 
                                href={drop.dataUrl} 
                                download={drop.filename}
                                className={`w-9 h-9 flex items-center justify-center rounded-full transition-all border border-transparent shrink-0
                                    ${isSelf 
                                        ? 'bg-white/10 text-white hover:bg-white/20' 
                                        : 'bg-gray-100 text-gray-500 hover:text-[#0051c3] hover:bg-blue-50'
                                    }`}
                            >
                                <Download size={18} />
                            </a>
                        </div>
                        <div className={`text-[10px] self-end -mt-1 -mb-1 ${isSelf ? 'text-white/70' : 'text-gray-400'}`}>
                            {time}
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default DropItem;
