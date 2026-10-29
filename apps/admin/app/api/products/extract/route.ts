import { NextResponse } from 'next/server';

interface ExtractedActive {
    name: string;
    percentage?: string;
    function: string;
    targetConcern: string;
}

// Clinical formulation knowledge base for fallback & instant offline resolution
const DERMATOLOGY_KNOWLEDGE_BASE: Array<{
    keywords: string[];
    name: string;
    defaultPercentage?: string;
    function: string;
    targetConcern: string;
}> = [
    {
        keywords: ['niacinamide', 'nicotinamide', 'vitamin b3'],
        name: 'Niacinamide (Vitamin B3)',
        defaultPercentage: '5%',
        function: 'Blocks melanosome transfer, regulates sebum, and enhances ceramide biosynthesis',
        targetConcern: 'Hyperpigmentation & Oiliness',
    },
    {
        keywords: ['azelaic', 'azelaic acid'],
        name: 'Azelaic Acid',
        defaultPercentage: '10%',
        function: 'Inhibits tyrosinase, neutralizes post-inflammatory erythema, and antibacterial',
        targetConcern: 'Post-Inflammatory Hyperpigmentation & Redness',
    },
    {
        keywords: ['salicylic', 'salicylic acid', 'bha'],
        name: 'Salicylic Acid (BHA)',
        defaultPercentage: '2%',
        function: 'Lipophilic beta-hydroxy acid that penetrates follicular infundibulum to clear sebum and comedones',
        targetConcern: 'Active Acne & Congested Pores',
    },
    {
        keywords: ['tranexamic', 'tranexamic acid'],
        name: 'Tranexamic Acid',
        defaultPercentage: '3%',
        function: 'Inhibits plasmin-induced melanogenesis and suppresses vascular hyperpigmentation (melasma)',
        targetConcern: 'Stubborn Melasma & Deep Pigment',
    },
    {
        keywords: ['vitamin c', 'ascorbic', 'l-ascorbic', 'tetrahexyldecyl', 'ascorbyl'],
        name: 'Vitamin C (L-Ascorbic Acid)',
        defaultPercentage: '15%',
        function: 'Potent antioxidant, copper-chelating tyrosinase inhibitor, and collagen synthesis promoter',
        targetConcern: 'Dullness & Oxidative UV Pigment',
    },
    {
        keywords: ['ceramide', 'ceramides', 'ceramide np', 'ceramide ap'],
        name: 'Ceramides NP/AP/EOP Complex',
        defaultPercentage: '2%',
        function: 'Reconstitutes intercellular lipid bilayer and prevents transepidermal water loss (TEWL)',
        targetConcern: 'Impaired Skin Barrier & Dehydration',
    },
    {
        keywords: ['cica', 'centella', 'madecassoside', 'asiaticoside'],
        name: 'Centella Asiatica (Cica / Madecassoside)',
        defaultPercentage: '1%',
        function: 'Downregulates pro-inflammatory cytokines, accelerates micro-wound healing and soothes erythema',
        targetConcern: 'Barrier Inflammation & Sensitivity',
    },
    {
        keywords: ['hyaluronic', 'hyaluronate', 'sodium hyaluronate'],
        name: 'Hyaluronic Acid Multi-Molecular',
        defaultPercentage: '2%',
        function: 'Hydrophilic humectant that draws ambient moisture into epidermal layers to restore turgor',
        targetConcern: 'Dehydration & Surface Tightness',
    },
    {
        keywords: ['zinc', 'zinc pca'],
        name: 'Zinc PCA',
        defaultPercentage: '1%',
        function: 'Inhibits 5-alpha reductase to control excess shine and suppresses p.acnes colonization',
        targetConcern: 'Microbial Acne & Excessive Shine',
    },
    {
        keywords: ['alpha arbutin', 'arbutin'],
        name: 'Alpha Arbutin',
        defaultPercentage: '2%',
        function: 'Hydroquinone glucoside derivative that slows down melanin synthesis without cytotoxicity',
        targetConcern: 'Uneven Tone & Dark Spots',
    },
    {
        keywords: ['retinol', 'retinoid', 'retinal', 'granactive'],
        name: 'Retinol / Granactive Retinoid',
        defaultPercentage: '0.3%',
        function: 'Stimulates epidermal cell turnover, expels hyperpigmented corneocytes, and boosts procollagen',
        targetConcern: 'Texture & Melanin Stagnation',
    },
    {
        keywords: ['glycolic', 'glycolic acid', 'aha'],
        name: 'Glycolic Acid (AHA)',
        defaultPercentage: '7%',
        function: 'Small-molecule alpha-hydroxy acid that dissolves desmosomes to peel dead surface keratin',
        targetConcern: 'Rough Texture & Surface Stagnant Pigment',
    },
    {
        keywords: ['panthenol', 'vitamin b5'],
        name: 'Panthenol (Pro-Vitamin B5)',
        defaultPercentage: '5%',
        function: 'Accelerates stratum corneum re-epithelialization and hydrates barrier fissures',
        targetConcern: 'Compromised Reactive Barrier',
    },
    {
        keywords: ['squalane'],
        name: 'Plant-Derived Squalane',
        defaultPercentage: '100%',
        function: 'Biocompatible emollient that mimics natural sebum mantle and locks in moisture without clogging',
        targetConcern: 'Moisture Barrier Depletion',
    },
];

function extractFromKnowledgeBase(text: string): ExtractedActive[] {
    const lower = text.toLowerCase();
    const results: ExtractedActive[] = [];
    const addedNames = new Set<string>();

    // Check for explicit percentages like "10% Niacinamide" or "Salicylic Acid 2%"
    for (const item of DERMATOLOGY_KNOWLEDGE_BASE) {
        for (const kw of item.keywords) {
            if (lower.includes(kw) && !addedNames.has(item.name)) {
                // Try to extract percentage near the keyword
                const regex = new RegExp(`(\\d+(?:\\.\\d+)?%)\\s*${kw}|${kw}\\s*(\\d+(?:\\.\\d+)?%)`, 'i');
                const match = text.match(regex);
                const percentage = match ? (match[1] || match[2]) : item.defaultPercentage;

                results.push({
                    name: item.name,
                    percentage,
                    function: item.function,
                    targetConcern: item.targetConcern,
                });
                addedNames.add(item.name);
                break;
            }
        }
    }

    return results;
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { productName, brand, rawText = '' } = body;

        const combinedText = `${brand || ''} ${productName || ''} ${rawText}`.trim();

        if (!combinedText) {
            return NextResponse.json({ error: 'Please provide a product name, brand, or ingredient list' }, { status: 400 });
        }

        const apiKey = process.env.OPENROUTER_API_KEY;

        // Try AI Vision/LLM analysis if API key is present
        if (apiKey) {
            try {
                const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${apiKey}`,
                        'Content-Type': 'application/json',
                        'HTTP-Referer': 'https://shynne.app',
                        'X-Title': 'SHYNNE Product Ingestion',
                    },
                    body: JSON.stringify({
                        model: process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-001',
                        messages: [
                            {
                                role: 'system',
                                content: `You are an expert cosmetic chemist and clinical dermatologist.
Given a skincare product name, brand, or ingredient text, identify the key active ingredients, their percentage (if known or standard), their primary dermatological function, and the target skin concern.

Respond ONLY with valid JSON in this exact structure:
{
  "activeIngredients": [
    {
      "name": "Niacinamide",
      "percentage": "10%",
      "function": "Blocks melanosome transfer and controls excess sebum",
      "targetConcern": "Hyperpigmentation & Texture"
    }
  ]
}`,
                            },
                            {
                                role: 'user',
                                content: `Extract active ingredients for this skincare product: "${combinedText}"`,
                            },
                        ],
                        temperature: 0.2,
                        max_tokens: 600,
                    }),
                });

                if (response.ok) {
                    const json = await response.json();
                    let rawContent = json.choices?.[0]?.message?.content || '';
                    if (rawContent.startsWith('```json')) {
                        rawContent = rawContent.replace(/^```json\s*/, '').replace(/\s*```$/, '');
                    } else if (rawContent.startsWith('```')) {
                        rawContent = rawContent.replace(/^```\s*/, '').replace(/\s*```$/, '');
                    }
                    const parsed = JSON.parse(rawContent.trim());
                    if (Array.isArray(parsed.activeIngredients) && parsed.activeIngredients.length > 0) {
                        return NextResponse.json({
                            success: true,
                            source: 'openrouter_ai',
                            data: parsed.activeIngredients,
                        });
                    }
                }
            } catch (aiErr) {
                console.warn('[AI_EXTRACT_WARN] OpenRouter failed, falling back to dermatology dictionary.', aiErr);
            }
        }

        // High-precision clinical dictionary fallback
        const extracted = extractFromKnowledgeBase(combinedText);

        if (extracted.length === 0) {
            // General default if completely unknown
            extracted.push({
                name: productName || 'Active Skincare Complex',
                percentage: undefined,
                function: 'Topical skin conditioning and protective moisture barrier support',
                targetConcern: 'General Skin Health',
            });
        }

        return NextResponse.json({
            success: true,
            source: 'clinical_dermatology_kb',
            data: extracted,
        });
    } catch (err: any) {
        console.error('[API_PRODUCTS_EXTRACT_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to extract ingredients' }, { status: 500 });
    }
}

