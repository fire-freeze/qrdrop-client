"use client"
import React from 'react';
import QRScanner from '../QrReader';

const ScannerSection = () => {
    return (
        <section id="scanner-section" className="flex lg:hidden justify-center items-center min-h-[50vh] py-10 w-full">
            <div className="w-full max-w-sm px-6 text-center">
                <div className="flex flex-col items-center gap-2 mb-6">
                    <h3 className="text-2xl font-bold text-gray-900">Ready to Scan?</h3>
                    <p className="text-sm text-gray-500">Align the QR code within the frame to connect instantly.</p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-md transition-all hover:border-[#0051c3]/30">
                    <QRScanner />
                </div>
            </div>
        </section>
    );
};

export default ScannerSection;
