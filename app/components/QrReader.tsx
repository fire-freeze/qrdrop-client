"use client"
import React from 'react';
import { useQrScanner } from '@/hooks/useQrScanner';

const QRScanner = () => {
    const { videoRef, canvasRef, qrData, isScanning, startVideo } = useQrScanner();

    return (
        <div className="flex flex-col items-center gap-6 w-full">
            <div className="relative w-full aspect-square max-w-[300px] overflow-hidden rounded-2xl border-2 border-white/20 shadow-2xl">
                <video 
                    ref={videoRef} 
                    className="absolute inset-0 w-full h-full object-cover"
                    playsInline
                />
                {isScanning && (
                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-0.5 bg-red-500/50 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]"></div>
                )}
                {!isScanning && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                        <p className="text-white/60 text-sm">Camera Offline</p>
                    </div>
                )}
            </div>
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            {qrData && (
                <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
                    <p className="text-center font-medium text-sm text-white">QR Code: <span className="text-orange-400">{qrData}</span></p>
                </div>
            )}
            <button 
                onClick={startVideo}
                disabled={isScanning}
                className={`px-8 py-3 font-bold rounded-full transition-all active:scale-95 shadow-lg ${
                    isScanning 
                    ? "bg-white/20 text-white/40 cursor-not-allowed" 
                    : "bg-white text-black hover:bg-white/90"
                }`}
            >
                {isScanning ? "Scanning..." : "Start Scanning"}
            </button>
        </div>
    );
};

export default QRScanner;

