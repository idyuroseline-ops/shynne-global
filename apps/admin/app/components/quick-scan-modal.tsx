'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Camera,
    X,
    RefreshCw,
    Check,
    UploadCloud,
    Sparkles,
} from 'lucide-react';

interface QuickScanModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function QuickScanModal({ isOpen, onClose }: QuickScanModalProps) {
    const router = useRouter();
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const [isCameraActive, setIsCameraActive] = useState(false);
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [userName, setUserName] = useState('Clinician Self-Scan');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            if (cameraStream) {
                cameraStream.getTracks().forEach((t) => t.stop());
                setCameraStream(null);
            }
            setIsCameraActive(false);
            setCapturedImage(null);
        }
    }, [isOpen]);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
                audio: false,
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            setCameraStream(stream);
            setIsCameraActive(true);
        } catch (err) {
            console.warn('Webcam permission error, fallback to photo upload', err);
            fileInputRef.current?.click();
        }
    };

    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach((t) => t.stop());
            setCameraStream(null);
        }
        setIsCameraActive(false);
    };

    const capturePhoto = () => {
        if (!videoRef.current || !canvasRef.current) return;
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
            setCapturedImage(dataUrl);
            stopCamera();
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    setCapturedImage(event.target.result as string);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveAndReview = async () => {
        setIsSaving(true);
        try {
            const res = await fetch('/api/scans', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: userName.trim() || 'Clinician Self-Scan',
                    imageUrl: capturedImage || '/images/scan-before-wide.jpg',
                    cohortTag: 'Lead-Clinician-Internal',
                    routineSummary: 'Direct clinician face capture',
                }),
            });

            if (res.ok) {
                const json = await res.json();
                onClose();
                router.push(`/training-studio?scanId=${json.data._id}`);
                router.refresh();
            }
        } catch (err) {
            console.error('Failed to save quick scan', err);
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="max-w-xl w-full p-6 sm:p-8 rounded-3xl bg-[#231a18] border border-white/15 shadow-2xl flex flex-col gap-5">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <Camera className="w-5 h-5 text-[var(--color-peach)]" />
                        <h2 className="text-xl font-serif text-white m-0">Take a Face Scan</h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-mono uppercase text-white/60">Subject Name / Label</label>
                    <input
                        type="text"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder="e.g. My Own Face or Client Sarah"
                        className="bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-[var(--color-peach)]"
                    />
                </div>

                {/* Viewfinder */}
                <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-black border border-white/15 flex flex-col items-center justify-center">
                    {capturedImage ? (
                        <img
                            src={capturedImage}
                            alt="Captured face preview"
                            className="w-full h-full object-cover object-center"
                        />
                    ) : (
                        <>
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className={`w-full h-full object-cover ${isCameraActive ? 'block' : 'hidden'}`}
                            />
                            {!isCameraActive && (
                                <div className="flex flex-col items-center gap-3 p-6 text-center">
                                    <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center">
                                        <Camera className="w-6 h-6 text-[var(--color-peach)]" />
                                    </div>
                                    <span className="text-xs font-mono text-white/80">Camera Ready</span>
                                    <span className="text-[11px] font-sans text-white/40">
                                        Click &apos;Open Camera&apos; below to begin your face scan.
                                    </span>
                                </div>
                            )}
                        </>
                    )}
                    <canvas ref={canvasRef} className="hidden" />
                </div>

                {/* Controls */}
                <div className="flex flex-col gap-2.5">
                    {capturedImage ? (
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setCapturedImage(null);
                                    startCamera();
                                }}
                                className="w-1/2 py-2.5 rounded-xl bg-white/10 text-white font-mono text-xs font-bold hover:bg-white/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>Retake</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleSaveAndReview}
                                disabled={isSaving}
                                className="w-1/2 py-2.5 rounded-xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                            >
                                {isSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-[var(--color-peach)]" />}
                                <span>{isSaving ? 'Processing...' : 'Review in Studio'}</span>
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col sm:flex-row gap-2.5">
                            {isCameraActive ? (
                                <button
                                    type="button"
                                    onClick={capturePhoto}
                                    className="w-full py-3 rounded-xl bg-[var(--color-peach)] text-[#181312] font-mono text-xs font-bold hover:bg-white transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <Camera className="w-4 h-4" />
                                    <span>Snap Face Photo</span>
                                </button>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        onClick={startCamera}
                                        className="w-full sm:w-1/2 py-2.5 rounded-xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <Camera className="w-3.5 h-3.5" />
                                        <span>Open Camera</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-full sm:w-1/2 py-2.5 rounded-xl bg-white/10 text-white font-mono text-xs font-bold hover:bg-white/20 transition-all flex items-center justify-center gap-2 cursor-pointer border border-white/10"
                                    >
                                        <UploadCloud className="w-3.5 h-3.5" />
                                        <span>Upload File</span>
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        capture="user"
                        onChange={handleFileUpload}
                        className="hidden"
                    />
                </div>
            </div>
        </div>
    );
}

