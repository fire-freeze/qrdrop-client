import React, { useState } from 'react';

interface TextSendFormProps {
    onSend: (text: string) => Promise<void>;
    disabled: boolean;
}

const TextSendForm = ({ onSend, disabled }: TextSendFormProps) => {
    const [text, setText] = useState("");

    const handleSend = async () => {
        if (!text.trim()) return;
        await onSend(text);
        setText("");
    };

    return (
        <div className="rounded-2xl bg-white/5 border border-white/10 p-4 transition-all hover:bg-white/[0.07]">
            <div className="text-sm font-semibold mb-2">Send text</div>
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full min-h-[120px] rounded-xl bg-black/20 border border-white/10 p-3 outline-none focus:border-white/30 transition-colors placeholder:text-white/20"
                placeholder="Type something to drop…"
            />
            <div className="flex justify-end pt-3">
                <button
                    className="px-4 py-2 rounded-lg bg-white text-black text-sm font-semibold disabled:opacity-50 transition-all active:scale-95 disabled:active:scale-100"
                    onClick={handleSend}
                    disabled={disabled || !text.trim()}
                >
                    Send
                </button>
            </div>
        </div>
    );
};

export default TextSendForm;
