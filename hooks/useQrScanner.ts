import { useRef, useState, useCallback } from 'react';
import jsQR from 'jsqr';
import { useRouter } from 'next/navigation';

export const useQrScanner = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [qrData, setQrData] = useState<string | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const router = useRouter();

    const stopVideo = useCallback(() => {
        if (videoRef.current && videoRef.current.srcObject) {
            (videoRef.current.srcObject as MediaStream)
                .getTracks()
                .forEach((track) => track.stop());
            setIsScanning(false);
        }
    }, []);

    const scan = useCallback(async () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            if (video.videoWidth === 0 || video.videoHeight === 0) {
                requestAnimationFrame(scan);
                return;
            }

            const canvas = canvasRef.current;
            const ctx = canvas.getContext("2d");
            if (!ctx) return;

            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);

            if (code) {
                setQrData(code.data);
                stopVideo();
                try {
                    const data = code.data.trim();
                    if (data.startsWith("http://") || data.startsWith("https://")) {
                        router.push(data.replace(/^https?:\/\/[^/]+/, ""));
                    } else {
                        router.push(`/session/${encodeURIComponent(data)}`);
                    }
                } catch {
                    // ignore
                }
            } else {
                setQrData(null);
                requestAnimationFrame(scan);
            }
        }
    }, [router, stopVideo]);

    const startVideo = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "environment" },
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.onloadedmetadata = () => {
                    videoRef.current?.play();
                    setIsScanning(true);
                    requestAnimationFrame(scan);
                };
            }
        } catch (err) {
            console.error("Error accessing camera:", err);
        }
    }, [scan]);

    return {
        videoRef,
        canvasRef,
        qrData,
        isScanning,
        startVideo,
        stopVideo
    };
};
