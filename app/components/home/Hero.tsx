"use client"
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Qrbox from '../Qrbox';

const keywords = ["Anonymous", "Decentralized", "Fast", "Secure"];

const KeywordSlideshow = () => {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setIndex((prevIndex) => (prevIndex + 1) % keywords.length);
        }, 2500);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="h-8 md:h-10 flex items-center justify-center lg:justify-start overflow-hidden">
            <AnimatePresence mode="wait">
                <motion.p
                    key={keywords[index]}
                    initial={{ x: -30, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 30, opacity: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="text-xl md:text-2xl font-bold text-[#0051c3] tracking-wider uppercase whitespace-nowrap"
                >
                    {keywords[index]}
                </motion.p>
            </AnimatePresence>
        </div>
    );
};

const Hero = () => {
    return (
        <section className="relative flex justify-center items-center min-h-[calc(100vh-80px)] py-12 lg:py-0 w-full">
            <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-white/35 via-white/10 to-transparent" />
            <div className="relative z-10 flex justify-between items-center flex-col lg:flex-row w-full px-6 md:px-12 lg:px-20 gap-10 lg:gap-0">
                <div className="flex flex-col gap-6 md:gap-8 w-full lg:w-[45%] text-center lg:text-left items-center lg:items-start">
                    <div className="space-y-2 w-full max-w-xl">
                        <h2 className="text-4xl md:text-5xl lg:text-5xl font-extrabold text-[#1d1d1f] tracking-tight leading-[1.1] drop-shadow-sm">
                            QrDrop
                        </h2>
                        <KeywordSlideshow />
                    </div>
                    <p className="text-base md:text-lg text-gray-700 max-w-md leading-relaxed font-medium drop-shadow-[0_1px_0_rgba(255,255,255,0.55)]">
                        Securely share files between your devices in real-time. No sign-up, no logs.
                    </p>
                    <button
                        onClick={() => document.getElementById('scanner-section')?.scrollIntoView({ behavior: 'smooth' })}
                        className="lg:hidden mt-4 px-10 py-3.5 bg-[#0051c3] hover:bg-[#0047ab] text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-95 flex items-center gap-3"
                    >
                        <span className="text-lg">Open Scanner</span>
                        <svg className="w-5 h-5 animate-bounce-y" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 13l-7 7-7-7" /></svg>
                    </button>
                </div>
                <div className="w-full flex justify-center lg:w-1/2">
                    <Qrbox />
                </div>
            </div>
        </section>
    );
};

export default Hero;
