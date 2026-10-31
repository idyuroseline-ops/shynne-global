'use client';

import React, { useState, useEffect } from 'react';
import {
    Database,
    Plus,
    Tag,
    Trash2,
    Sparkles,
    CheckCircle2,
    RefreshCw,
    Layers,
    Info,
} from 'lucide-react';
import { IngestedProductItem } from '@shynne/types';

export default function ProductIngestionPage() {
    const [products, setProducts] = useState<IngestedProductItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Form inputs
    const [brand, setBrand] = useState('');
    const [productName, setProductName] = useState('');
    const [bottleSize, setBottleSize] = useState('50ml');
    const [cadence, setCadence] = useState<'AM' | 'PM' | 'Both'>('Both');
    const [notes, setNotes] = useState('');

    // Actives
    const [actives, setActives] = useState<Array<{ name: string; percentage?: string; function: string; targetConcern: string }>>([
        { name: 'Niacinamide', percentage: '10%', function: 'Sebum balance & Barrier strength', targetConcern: 'Hyperpigmentation & Oil' },
    ]);
    const [newActiveName, setNewActiveName] = useState('');
    const [newActivePercentage, setNewActivePercentage] = useState('');
    const [newActiveFunction, setNewActiveFunction] = useState('');

    const [isSaving, setIsSaving] = useState(false);
    const [isExtracting, setIsExtracting] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const loadProducts = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/products');
            const json = await res.json();
            if (json?.data) {
                setProducts(json.data);
            }
        } catch (err) {
            console.error('Failed to load products', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const handleAiExtractActives = async () => {
        if (!productName.trim() && !brand.trim() && !notes.trim()) {
            alert('Please enter at least a Brand, Product Name, or Ingredient notes first.');
            return;
        }

        setIsExtracting(true);
        try {
            const res = await fetch('/api/products/extract', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    brand: brand.trim(),
                    productName: productName.trim(),
                    rawText: notes.trim(),
                }),
            });

            if (res.ok) {
                const json = await res.json();
                if (json?.data && Array.isArray(json.data)) {
                    setActives(json.data);
                    setSuccessMessage(`AI extracted ${json.data.length} active ingredient(s) and clinical functions!`);
                    setTimeout(() => setSuccessMessage(null), 4000);
                }
            }
        } catch (err) {
            console.error('Error auto-extracting actives', err);
        } finally {
            setIsExtracting(false);
        }
    };

    const handleAddActive = () => {
        if (!newActiveName.trim()) return;
        setActives([
            ...actives,
            {
                name: newActiveName.trim(),
                percentage: newActivePercentage.trim() || undefined,
                function: newActiveFunction.trim() || 'Barrier support & healing',
                targetConcern: 'General Skin Health',
            },
        ]);
        setNewActiveName('');
        setNewActivePercentage('');
        setNewActiveFunction('');
    };

    const handleRemoveActive = (index: number) => {
        setActives(actives.filter((_, i) => i !== index));
    };

    const handleSaveProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!productName.trim()) return;

        setIsSaving(true);
        setSuccessMessage(null);

        try {
            const res = await fetch('/api/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    brand: brand.trim() || 'Custom Formulation',
                    productName: productName.trim(),
                    bottleSize,
                    activeIngredients: actives,
                    usageCadence: cadence,
                    notes: notes.trim(),
                }),
            });

            if (res.ok) {
                setSuccessMessage(`Ingested ${productName} (${bottleSize}) into Regimen DB!`);
                setBrand('');
                setProductName('');
                setNotes('');
                await loadProducts();
            }
        } catch (err) {
            console.error('Error saving product', err);
        } finally {
            setIsSaving(false);
            setTimeout(() => setSuccessMessage(null), 4000);
        }
    };

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto flex flex-col gap-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-serif text-white tracking-wide m-0">
                        Product &amp; Ingredient Ingestion
                    </h1>
                    <p className="text-sm font-sans text-white/60 mt-1 m-0">
                        Record products used by clients, bottle sizes, and their key active ingredients to train the AI on empirical skin responses.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={loadProducts}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs font-mono border border-white/10 transition-all self-start sm:self-auto"
                >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Refresh</span>
                </button>
            </div>

            {/* Ingestion Form Card */}
            <div className="p-6 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col gap-5">
                <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-[var(--color-peach)]" />
                    <h2 className="text-base font-serif text-white m-0">Ingest New Skincare Product</h2>
                </div>

                <form onSubmit={handleSaveProduct} className="flex flex-col gap-5">
                    {/* Top Row: Brand, Product Name, Bottle Size, Cadence */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-mono uppercase text-white/60">Brand / Lab</label>
                            <input
                                type="text"
                                value={brand}
                                onChange={(e) => setBrand(e.target.value)}
                                placeholder="e.g. CeraVe or The Ordinary"
                                className="bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-[var(--color-peach)]"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-mono uppercase text-white/60">Product Name</label>
                            <input
                                type="text"
                                required
                                value={productName}
                                onChange={(e) => setProductName(e.target.value)}
                                placeholder="e.g. 10% Niacinamide + Zinc Serum"
                                className="bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-[var(--color-peach)]"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-mono uppercase text-white/60">Bottle Size</label>
                            <select
                                value={bottleSize}
                                onChange={(e) => setBottleSize(e.target.value)}
                                className="bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-[var(--color-peach)]"
                            >
                                <option value="15ml">15ml (Sample / Eye Care)</option>
                                <option value="30ml">30ml (Standard Serum)</option>
                                <option value="50ml">50ml (Cream / Treatment)</option>
                                <option value="100ml">100ml (Fluid / Toner)</option>
                                <option value="150ml">150ml (Cleanser / Mist)</option>
                                <option value="200ml">200ml (Body / Large Wash)</option>
                                <option value="250ml+">250ml+ (Jumbo Size)</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-mono uppercase text-white/60">Usage Cadence</label>
                            <select
                                value={cadence}
                                onChange={(e) => setCadence(e.target.value as any)}
                                className="bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-[var(--color-peach)]"
                            >
                                <option value="Both">Both AM &amp; PM</option>
                                <option value="AM">Morning (AM) Only</option>
                                <option value="PM">Night (PM) Only</option>
                            </select>
                        </div>
                    </div>

                    {/* Active Ingredients Builder */}
                    <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col gap-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <span className="text-xs font-mono uppercase text-white/70">
                                Active Ingredients &amp; Clinical Mechanisms ({actives.length})
                            </span>
                            <button
                                type="button"
                                onClick={handleAiExtractActives}
                                disabled={isExtracting}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-peach)]/20 hover:bg-[var(--color-peach)]/30 text-[var(--color-peach-soft)] border border-[var(--color-peach)]/30 text-xs font-mono transition-all cursor-pointer disabled:opacity-50"
                            >
                                {isExtracting ? (
                                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                    <Sparkles className="w-3.5 h-3.5 text-[var(--color-peach)]" />
                                )}
                                <span>{isExtracting ? 'AI Analyzing Formulation...' : 'AI Auto-Extract Actives'}</span>
                            </button>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {actives.map((act, idx) => (
                                <span
                                    key={idx}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 text-xs font-mono text-white border border-white/15"
                                >
                                    <span className="font-bold text-[var(--color-peach)]">
                                        {act.name} {act.percentage ? `(${act.percentage})` : ''}
                                    </span>
                                    <span className="text-white/40">·</span>
                                    <span className="text-white/70">{act.function}</span>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveActive(idx)}
                                        className="text-white/40 hover:text-red-400 ml-1 font-bold"
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>

                        {/* Add Active Sub-form */}
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-2">
                            <input
                                type="text"
                                placeholder="Active (e.g. Azelaic Acid)"
                                value={newActiveName}
                                onChange={(e) => setNewActiveName(e.target.value)}
                                className="bg-black/60 border border-white/20 rounded-lg px-2.5 py-1.5 text-white text-xs font-mono"
                            />
                            <input
                                type="text"
                                placeholder="% (e.g. 10%)"
                                value={newActivePercentage}
                                onChange={(e) => setNewActivePercentage(e.target.value)}
                                className="bg-black/60 border border-white/20 rounded-lg px-2.5 py-1.5 text-white text-xs font-mono"
                            />
                            <input
                                type="text"
                                placeholder="Function (e.g. Fades dark spots)"
                                value={newActiveFunction}
                                onChange={(e) => setNewActiveFunction(e.target.value)}
                                className="bg-black/60 border border-white/20 rounded-lg px-2.5 py-1.5 text-white text-xs font-mono"
                            />
                            <button
                                type="button"
                                onClick={handleAddActive}
                                className="py-1.5 px-3 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-mono flex items-center justify-center gap-1.5"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add Active</span>
                            </button>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex items-center justify-between">
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="py-2.5 px-6 rounded-xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-peach)] transition-all flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
                        >
                            {isSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                            <span>Save Product to Intelligence DB</span>
                        </button>
                        {successMessage && (
                            <p className="text-xs font-mono text-[var(--color-sage)] m-0 animate-fade-in">{successMessage}</p>
                        )}
                    </div>
                </form>
            </div>

            {/* Ingested Products Directory */}
            <div className="p-6 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h2 className="text-base font-serif text-white m-0">
                        Ingested Skincare Catalog ({products.length})
                    </h2>
                    <input
                        type="text"
                        placeholder="Filter by product, brand, or active..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-black/50 border border-white/20 rounded-xl px-3 py-1.5 text-white text-xs font-mono focus:outline-none focus:border-[var(--color-peach)] w-full sm:w-64"
                    />
                </div>

                {isLoading ? (
                    <div className="py-8 text-center text-xs font-mono text-white/40">Loading products...</div>
                ) : products.length === 0 ? (
                    <div className="py-8 text-center text-xs font-mono text-white/40">
                        No products ingested yet. Fill out the form above to log the skincare products you bought.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {products
                            .filter((p) => {
                                if (!searchQuery.trim()) return true;
                                const q = searchQuery.toLowerCase();
                                return (
                                    p.productName.toLowerCase().includes(q) ||
                                    p.brand.toLowerCase().includes(q) ||
                                    p.activeIngredients?.some((act) => act.name.toLowerCase().includes(q))
                                );
                            })
                            .map((p) => (
                            <div key={p.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col justify-between gap-3">
                                <div>
                                    <div className="flex items-center justify-between text-[10px] font-mono text-white/40 mb-1">
                                        <span className="uppercase tracking-wider">{p.brand}</span>
                                        <span className="px-2 py-0.5 rounded-full bg-white/10 text-white font-bold">{p.bottleSize}</span>
                                    </div>
                                    <h3 className="text-sm font-serif text-white m-0">{p.productName}</h3>
                                    <span className="text-[10px] font-mono text-[var(--color-peach)]">Cadence: {p.usageCadence}</span>
                                </div>

                                <div className="space-y-1">
                                    <span className="text-[10px] font-mono uppercase text-white/50">Actives:</span>
                                    <div className="flex flex-wrap gap-1">
                                        {p.activeIngredients?.map((act, i) => (
                                            <span key={i} className="text-[10px] font-mono bg-white/10 px-2 py-0.5 rounded text-white/90">
                                                {act.name} {act.percentage ? `(${act.percentage})` : ''}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

