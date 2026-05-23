import React from 'react';

interface FileSendFormProps {
    onSend: (file: File) => Promise<void>;
    disabled: boolean;
}

const FileSendForm = ({ onSend, disabled }: FileSendFormProps) => {
    return (
        <div className="rounded-2xl bg-white/5 border border-white/10 p-4 transition-all hover:bg-white/[0.07]">
            <div className="text-sm font-semibold mb-2">Send file</div>
            <label className="block w-full rounded-xl bg-black/20 border border-white/10 p-6 text-sm text-white/70 cursor-pointer hover:bg-black/25 transition-colors text-center border-dashed">
                <input
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void onSend(f);
                        e.currentTarget.value = "";
                    }}
                    disabled={disabled}
                />
                <span className="block mb-1 font-medium">Click to choose a file</span>
                <span className="text-[10px] text-white/40 uppercase tracking-wider">In-memory transfer • keep it small</span>
            </label>
        </div>
    );
};

export default FileSendForm;
