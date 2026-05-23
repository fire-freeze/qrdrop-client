import React, { useState, useRef } from 'react';
import { PlusCircle, Gift, StickyNote, Smile, Plus } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ChatInputProps {
    onSendText: (text: string) => void;
    onSendFile: (file: File) => void;
    disabled?: boolean;
    placeholder?: string;
}

const ChatInput = ({ onSendText, onSendFile, disabled, placeholder }: ChatInputProps) => {
    const [text, setText] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (text.trim() && !disabled) {
            onSendText(text);
            setText('');
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && !disabled) {
            onSendFile(file);
        }
    };

    return (
        <div className="flex flex-col w-full relative z-20">
            <form
                onSubmit={handleSubmit}
                className="flex items-center gap-3 bg-white/80 backdrop-blur-xl border border-gray-200 rounded-2xl px-4 py-2 shadow-lg focus-within:border-[#0051c3]/50 focus-within:bg-white transition-all duration-300"
            >
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-gray-200 text-[#0051c3] transition-all cursor-pointer shrink-0"
                >
                    <Plus size={20} />
                </Button>

                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                />

                <Input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={placeholder || "Type a message or drop a file..."}
                    className="flex-1 bg-transparent border-none outline-none text-[#1d1d1f] placeholder-gray-400 text-[14px] md:text-[15px] h-8 focus-visible:ring-0 shadow-none px-0"
                    disabled={disabled}
                />


            </form>
        </div>
    );
};

export default ChatInput;
