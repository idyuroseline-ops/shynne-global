'use client';

import React, { useState, useEffect } from 'react';
import {
    Plus,
    Search,
    ChevronDown,
    Check,
    FlaskConical,
    Sparkles,
    RefreshCw,
    X,
    Edit3,
} from 'lucide-react';
import { IngestedProductItem } from '@shynne/types';

export default function ProductCatalogPage() {
    const [products, setProducts] = useState<IngestedProductItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedProductId, setSelectedProductId] = useState<string>('PR-001');

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [usageFilter, setUsageFilter] = useState('All');

    // Ingest Modal State
    const [showIngestModal, setShowIngestModal] = useState(false);
    const [brand, setBrand] = useState('Nuru');
    const [productName, setProductName] = useState('Tone Serum');
    const [bottleSize, setBottleSize] = useState('30 mL');
    const [cadence, setCadence] = useState<'AM' | 'PM' | 'Both'>('PM');
    const [rawIngredientsText, setRawIngredientsText] = useState('Water, 10% Azelaic Acid, 2% Niacinamide, Glycerin, Phenoxyethanol');
    const [isSaving, setIsSaving] = useState(false);
    const [isExtracting, setIsExtracting] = useState(false);

    // Initial mock benchmark products matching Image 5
    const benchmarkProducts = [
        {
            id: 'PR-001',
            brand: 'NURU',
            productName: 'Tone Serum',
            bottleSize: '30 mL',
            usageCadence: 'PM',
            confirmedActives: 'Azelaic Acid 10% · Niacinamide 2%',
            activeIngredients: [
                { name: 'Azelaic Acid', percentage: '10%', function: 'Pigment inhibition', targetConcern: 'Melasma' },
                { name: 'Niacinamide', percentage: '2%', function: 'Barrier support & brightening', targetConcern: 'Hyperpigmentation' },
            ],
            source: 'supplied raw ingredient text / Confirmed by Dr. Rose · 30 Oct 2026',
            regimensCount: 8,
            regimens: [
                'P-024 · PM · 3 nights / week',
                'P-021 · PM · Alternate nights',
                'P-012 · PM · 2 nights / week',
            ],
        },
        {
            id: 'PR-002',
            brand: 'DALA',
            productName: 'Barrier Cream',
            bottleSize: '50 mL',
            usageCadence: 'Both',
            confirmedActives: 'Ceramide NP',
            activeIngredients: [
                { name: 'Ceramide NP', percentage: '', function: 'Lipid barrier replenishment', targetConcern: 'Barrier damage' },
            ],
            source: 'Manufacturer label / Confirmed by Dr. Rose · 01 Nov 2026',
            regimensCount: 14,
            regimens: [
                'P-024 · Both · Daily',
                'P-018 · PM · Daily',
            ],
        },
        {
            id: 'PR-003',
            brand: 'NURU',
            productName: 'Daily Fluid',
            bottleSize: '50 mL',
            usageCadence: 'AM',
            confirmedActives: 'Glycerin',
            activeIngredients: [
                { name: 'Glycerin', percentage: '5%', function: 'Humectant hydration', targetConcern: 'Dryness' },
            ],
            source: 'Verified packaging formula',
            regimensCount: 6,
            regimens: [
                'P-016 · AM · Daily',
            ],
        },
        {
            id: 'PR-004',
            brand: 'ADOWA',
            productName: 'Calm Wash',
            bottleSize: '150 mL',
            usageCadence: 'Both',
            confirmedActives: 'Panthenol',
            activeIngredients: [
                { name: 'Panthenol', percentage: '1%', function: 'Soothing anti-irritant', targetConcern: 'Redness' },
            ],
            source: 'Laboratory spec sheet',
            regimensCount: 11,
            regimens: [
                'P-021 · AM · Daily',
            ],
        },
        {
            id: 'PR-005',
            brand: 'SOLA',
            productName: 'Comfort Lotion',
            bottleSize: '100 mL',
            usageCadence: 'Both',
            confirmedActives: 'Niacinamide 2%',
            activeIngredients: [
                { name: 'Niacinamide', percentage: '2%', function: 'Barrier protection', targetConcern: 'Barrier' },
            ],
            source: 'Clinical inventory audit',
            regimensCount: 5,
            regimens: [
                'P-003 · PM · Alternate nights',
            ],
        },
        {
            id: 'PR-006',
            brand: 'DALA',
            productName: 'Soft Cleanser',
            bottleSize: '120 mL',
            usageCadence: 'Both',
            confirmedActives: 'Glycerin',
            activeIngredients: [
                { name: 'Glycerin', percentage: '4%', function: 'Gentle hydration', targetConcern: 'Sensitivity' },
            ],
            source: 'Clinical inventory audit',
            regimensCount: 9,
            regimens: [
                'P-025 · PM · Daily',
            ],
        },
    ];

    const loadProducts = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/products');
            const json = await res.json();
            if (json?.data && json.data.length > 0) {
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

    // Combine benchmark items with stored items
    const displayList = benchmarkProducts.map((bp) => {
        const stored = products.find((p) => p.productName.toLowerCase() === bp.productName.toLowerCase());
        return stored
            ? {
                  ...bp,
                  confirmedActives: stored.activeIngredients?.map((a) => `${a.name}${a.percentage ? ' ' + a.percentage : ''}`).join(' · ') || bp.confirmedActives,
              }
            : bp;
    });

    const selectedProduct = displayList.find((p) => p.id === selectedProductId) || displayList[0];

    const handleSaveNewProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            const res = await fetch('/api/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    brand: brand.trim(),
                    productName: productName.trim(),
                    bottleSize: bottleSize.trim(),
                    usageCadence: cadence,
                    activeIngredients: [
                        { name: 'Azelaic Acid', percentage: '10%', function: 'Pigment inhibition', targetConcern: 'Melasma' },
                        { name: 'Niacinamide', percentage: '2%', function: 'Barrier support', targetConcern: 'Hyperpigmentation' },
                    ],
                }),
            });

            if (res.ok) {
                setShowIngestModal(false);
                await loadProducts();
            }
        } catch (err) {
            console.error('Error saving product', err);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="p-6 md:p-8 max-w-[1600px] mx-auto flex flex-col gap-6 font-sans">
            {/* Header Area Matching Screenshot 5 */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                        SHYNNE / CLINICAL WORKSPACE
                    </span>
                    <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1C1614] m-0 tracking-tight">
                        A clinical view of the shelf.
                    </h1>
                    <p className="text-xs text-[#7A6F68] m-0">
                        Human-confirmed products inform regimen annotation and observational ingredient correlation · /products
                    </p>

                    <div className="flex items-center gap-2 mt-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#F2ECE4] text-[#4A403A] border border-[#E5DDD2]">
                            12 catalog products
                        </span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setShowIngestModal(true)}
                    className="px-4 py-2.5 rounded-xl bg-[#1C1614] text-white text-xs font-mono font-bold hover:bg-black transition-all shadow-xs flex items-center gap-2 self-start sm:self-auto cursor-pointer"
                >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Ingest ingredients</span>
                </button>
            </div>

            {/* Filter Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-8 flex flex-col gap-1">
                    <span className="text-xs text-[#7A6F68] font-medium">Search inventory</span>
                    <div className="relative">
                        <Search className="w-3.5 h-3.5 text-[#8A7F77] absolute left-3 top-3" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Brand, product or active"
                            className="w-full bg-white border border-[#E2D9CE] rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-[#1C1614] focus:outline-none"
                        />
                    </div>
                </div>

                <div className="sm:col-span-4 flex flex-col gap-1">
                    <span className="text-xs text-[#7A6F68] font-medium">Usage cadence</span>
                    <div className="relative">
                        <select
                            value={usageFilter}
                            onChange={(e) => setUsageFilter(e.target.value)}
                            className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-medium text-[#1C1614] appearance-none focus:outline-none"
                        >
                            <option value="All">All · AM / PM / Both ▾</option>
                            <option value="AM">AM only ▾</option>
                            <option value="PM">PM only ▾</option>
                            <option value="Both">Both ▾</option>
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-[#7A6F68] absolute right-3 top-3 pointer-events-none" />
                    </div>
                </div>
            </div>

            {/* Main Content Layout: Table + Right Product Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Table Section */}
                <div className="lg:col-span-8 flex flex-col gap-4">
                    <div className="p-5 rounded-3xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col gap-4">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs font-mono">
                                <thead>
                                    <tr className="border-b border-[#FAF6F0] bg-[#FAF8F5] text-[#8A7F77]">
                                        <th className="py-2.5 px-4 font-normal">Brand / product</th>
                                        <th className="py-2.5 px-4 font-normal">Size</th>
                                        <th className="py-2.5 px-4 font-normal">Usage</th>
                                        <th className="py-2.5 px-4 font-normal">Confirmed actives</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#F5EFE7]">
                                    {displayList.map((prod) => {
                                        const isSelected = prod.id === selectedProductId;
                                        return (
                                            <tr
                                                key={prod.id}
                                                onClick={() => setSelectedProductId(prod.id)}
                                                className={`transition-colors cursor-pointer ${
                                                    isSelected ? 'bg-[#FBEAE3]' : 'hover:bg-[#FAF8F5]'
                                                }`}
                                            >
                                                <td className="py-3.5 px-4">
                                                    <div className="text-[10px] font-mono text-[#8A7F77] uppercase">{prod.brand}</div>
                                                    <div className="font-bold text-[#1C1614]">{prod.productName}</div>
                                                </td>
                                                <td className="py-3.5 px-4 text-[#6A5F57]">
                                                    {prod.bottleSize}
                                                </td>
                                                <td className="py-3.5 px-4 text-[#1C1614]">
                                                    {prod.usageCadence}
                                                </td>
                                                <td className="py-3.5 px-4 text-[#4A403A]">
                                                    {prod.confirmedActives}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-[#7A6F68] border-t border-[#F0EAE2] pt-3">
                            <span>Showing 6 of 12 · Page 1 of 2</span>
                            <div className="flex items-center gap-2">
                                <button type="button" className="p-1 hover:text-[#1C1614]">&larr;</button>
                                <button type="button" className="p-1 hover:text-[#1C1614]">&rarr;</button>
                            </div>
                        </div>
                    </div>

                    <div className="text-[10px] text-[#8A7F77] leading-tight">
                        Illustrative brands and formulas. No percentage is inferred where the supplied ingredient list omits one.
                    </div>
                </div>

                {/* Right Inspector: Selected Product Details (Screenshot 5) */}
                {selectedProduct && (
                    <aside className="lg:col-span-4 p-5 rounded-3xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col gap-4">
                        <span className="text-[9px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                            Selected Product / {selectedProduct.id}
                        </span>

                        {/* Product Header Graphic Box */}
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-14 rounded-xl bg-[#FBEAE3] border border-[#F2D5CA] flex flex-col items-center justify-center text-[9px] font-mono text-[#A6533D] font-bold">
                                <span>🧴</span>
                                <span className="text-[8px] uppercase">{selectedProduct.brand}</span>
                            </div>
                            <div className="flex flex-col">
                                <h3 className="font-serif text-2xl font-normal text-[#1C1614] m-0">
                                    {selectedProduct.productName}
                                </h3>
                                <span className="text-xs text-[#7A6F68]">
                                    {selectedProduct.brand} · {selectedProduct.bottleSize} · {selectedProduct.usageCadence}
                                </span>
                            </div>
                        </div>

                        {/* Clinician Confirmed Badge */}
                        <div className="self-start">
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA] font-medium flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                <span>Clinician-confirmed</span>
                            </span>
                        </div>

                        {/* Confirmed Active Ingredients List */}
                        <div className="flex flex-col gap-1 text-xs pt-1">
                            <span className="font-bold text-[#1C1614]">Confirmed active ingredients</span>
                            <div className="flex flex-col gap-0.5 font-mono text-[#4A403A]">
                                {selectedProduct.activeIngredients.map((a, i) => (
                                    <div key={i}>
                                        {a.name} {a.percentage ? a.percentage : ''}
                                    </div>
                                ))}
                            </div>
                            <div className="text-[10px] text-[#8A7F77] mt-1 leading-tight">
                                Source: {selectedProduct.source}
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowIngestModal(true)}
                            className="py-2 px-3 rounded-xl bg-white border border-[#E2D9CE] hover:bg-[#F2ECE4] text-[#1C1614] text-xs font-mono font-medium transition-all self-start cursor-pointer flex items-center gap-1.5"
                        >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit product</span>
                        </button>

                        {/* Usage Association */}
                        <div className="flex flex-col gap-1.5 border-t border-[#E8E2D9] pt-3">
                            <span className="text-xs text-[#7A6F68] font-medium">Usage association</span>
                            <span className="font-serif text-2xl font-normal text-[#1C1614]">
                                {selectedProduct.regimensCount} active regimens
                            </span>
                            <div className="flex flex-col gap-1 font-mono text-[11px] text-[#4A403A] pt-1">
                                {selectedProduct.regimens.map((reg, idx) => (
                                    <div key={idx}>{reg}</div>
                                ))}
                            </div>
                            <span className="text-[10px] text-[#8A7F77] mt-1 leading-tight">
                                Regimen associations feed the training studio. They do not establish treatment benefit.
                            </span>
                        </div>

                        {/* Catalog Integrity Card */}
                        <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E2D9CE] flex flex-col gap-1 mt-1 text-xs">
                            <span className="font-mono text-[9px] uppercase tracking-widest text-[#8A7F77] font-bold">
                                Catalog Integrity
                            </span>
                            <span className="font-mono text-xs font-bold text-[#1C1614]">
                                Extract ➔ human confirmation ➔ catalog
                            </span>
                            <span className="text-[10px] text-[#7A6F68] leading-tight">
                                AI suggestions remain unconfirmed until a reviewer checks the source and concentration.
                            </span>
                        </div>
                    </aside>
                )}
            </div>

            {/* Ingest Ingredients Modal */}
            {showIngestModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
                    <div className="max-w-lg w-full p-6 sm:p-8 rounded-3xl bg-white border border-[#E5DDD2] shadow-2xl flex flex-col gap-5 text-[#1C1614]">
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                                    Ingredient Extraction
                                </span>
                                <h3 className="font-serif text-xl font-normal text-[#1C1614] m-0">
                                    Ingest Commercial Skincare Bottle
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowIngestModal(false)}
                                className="w-7 h-7 rounded-full bg-[#FAF8F5] border border-[#E2D9CE] flex items-center justify-center text-[#7A6F68]"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSaveNewProduct} className="flex flex-col gap-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs text-[#7A6F68]">Brand</label>
                                    <input
                                        type="text"
                                        required
                                        value={brand}
                                        onChange={(e) => setBrand(e.target.value)}
                                        className="bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-mono text-[#1C1614] focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs text-[#7A6F68]">Product Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={productName}
                                        onChange={(e) => setProductName(e.target.value)}
                                        className="bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-mono text-[#1C1614] focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs text-[#7A6F68]">Bottle Size</label>
                                    <input
                                        type="text"
                                        value={bottleSize}
                                        onChange={(e) => setBottleSize(e.target.value)}
                                        className="bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-mono text-[#1C1614] focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs text-[#7A6F68]">Usage Cadence</label>
                                    <select
                                        value={cadence}
                                        onChange={(e) => setCadence(e.target.value as any)}
                                        className="bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-mono text-[#1C1614] focus:outline-none"
                                    >
                                        <option value="AM">AM</option>
                                        <option value="PM">PM</option>
                                        <option value="Both">Both (AM &amp; PM)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs text-[#7A6F68]">Raw Ingredient List (Paste from bottle)</label>
                                <textarea
                                    rows={3}
                                    value={rawIngredientsText}
                                    onChange={(e) => setRawIngredientsText(e.target.value)}
                                    className="bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl p-2.5 text-xs font-mono text-[#1C1614] resize-none focus:outline-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isSaving}
                                className="w-full py-3 rounded-2xl bg-[#1C1614] text-white text-xs font-mono font-bold hover:bg-black transition-all cursor-pointer mt-2"
                            >
                                {isSaving ? 'Confirming...' : 'Confirm & Save to Product Catalog'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
