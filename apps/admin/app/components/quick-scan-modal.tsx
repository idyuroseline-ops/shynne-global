'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { GuidedFaceScanner } from './guided-face-scanner';

interface QuickScanModalProps {
    isOpen: boolean;
    onClose: () => void;
    onScanCreated?: (scanId: string) => void;
}

/**
 * Modal hosting the 3-angle guided facial scanner for clinicians and Training Studio calibration.
 */
export function QuickScanModal({ isOpen, onClose, onScanCreated }: QuickScanModalProps) {
    const router = useRouter();
    const [userName, setUserName] = useState('Dr. Rose (Self-Scan)');
    const [isSaving, setIsSaving] = useState(false);

    const handleCompleteScan = async (angles: { front: string; left?: string; right?: string }) => {
        setIsSaving(true);
        try {
            const res = await fetch('/api/scans', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: userName.trim() || 'Clinician Self-Scan',
                    imageUrl: angles.front,
                    images: angles,
                    cohortTag: '2026 · Batch 1',
                    routineSummary: 'Direct 3-angle clinician facial calibration scan',
                }),
            });

            if (res.ok) {
                const json = await res.json();
                onClose();
                if (onScanCreated && json?.data?._id) {
                    onScanCreated(json.data._id);
                } else if (json?.data?._id) {
                    router.push(`/training-studio?scanId=${json.data._id}`);
                    router.refresh();
                }
            }
        } catch (err) {
            console.error('Failed to save quick scan', err);
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in font-sans overflow-y-auto">
            <div className="max-w-2xl w-full p-5 sm:p-7 rounded-3xl bg-white border border-[#E5DDD2] shadow-2xl flex flex-col gap-4 text-[#1C1614] my-auto">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                            Guided Multi-Angle Capture
                        </span>
                        <h2 className="font-serif text-2xl font-normal text-[#1C1614] m-0">
                            3-Angle Face Scan
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSaving}
                        aria-label="Close scan modal"
                        className="w-8 h-8 rounded-full bg-[#FAF8F5] border border-[#E2D9CE] flex items-center justify-center text-[#7A6F68] hover:text-[#1C1614] transition-colors cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs text-[#7A6F68]">Subject Name / Alias</label>
                    <input
                        type="text"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder="e.g. Dr. Rose or P-026"
                        className="bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-mono text-[#1C1614] focus:outline-none"
                    />
                </div>

                <GuidedFaceScanner
                    onComplete={handleCompleteScan}
                    onCancel={onClose}
                    submitLabel="Run Qwen AI Scan & Review in Studio"
                    isSubmitting={isSaving}
                />
            </div>
        </div>
    );
}
