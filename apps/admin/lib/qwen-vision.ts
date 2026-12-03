import { BarrierHealthStatus, ClimateContext, QwenScanOutput, SpatialRegion } from '@shynne/types';

interface RunQwenInput {
    images?: {
        front?: string;
        left?: string;
        right?: string;
    };
    climate?: Partial<ClimateContext>;
    concerns?: string[];
    dayNumber?: number;
    routineSummary?: string;
}

export interface RunQwenOutput {
    qwenRawJson: QwenScanOutput;
    hyperpigmentationIndex: number;
    barrierHealthStatus: BarrierHealthStatus;
    activeLesionCount: number;
    recommendedIngredients: string[];
    climateContext: ClimateContext;
    aiSource: 'openrouter' | 'fallback';
    model: string;
}

function cleanAndParseJSON(rawText: string) {
    let clean = rawText.trim();
    if (clean.startsWith('```json')) {
        clean = clean.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (clean.startsWith('```')) {
        clean = clean.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }
    return JSON.parse(clean);
}

function isRemoteOrDataImage(url?: string): url is string {
    return Boolean(url && (url.startsWith('data:image/') || url.startsWith('https://') || url.startsWith('http://')));
}

function normalizeBarrierStatus(status: unknown): BarrierHealthStatus {
    if (status === 'intact' || status === 'mildly_impaired' || status === 'severely_damaged') {
        return status;
    }
    return 'mildly_impaired';
}

function normalizeRegions(regions: unknown, defaultType: SpatialRegion['type']): SpatialRegion[] {
    if (!Array.isArray(regions)) return [];
    return regions
        .filter((r) => r && typeof r === 'object')
        .map((r: any, idx: number) => ({
            id: typeof r.id === 'string' && r.id ? r.id : `anno_${defaultType}_${Date.now()}_${idx}`,
            label: typeof r.label === 'string' && r.label ? r.label : `${defaultType} #${idx + 1}`,
            type:
                r.type === 'hyperpigmentation' || r.type === 'lesion' || r.type === 'barrier_redness'
                    ? r.type
                    : defaultType,
            x: Math.max(0, Math.min(95, Number(r.x) || 25)),
            y: Math.max(0, Math.min(95, Number(r.y) || 35)),
            width: Math.max(4, Math.min(60, Number(r.width) || 12)),
            height: Math.max(4, Math.min(60, Number(r.height) || 12)),
            severity: r.severity === 'mild' || r.severity === 'moderate' || r.severity === 'severe' ? r.severity : 'mild',
            note: typeof r.note === 'string' ? r.note : undefined,
            confidence: typeof r.confidence === 'number' ? r.confidence : 0.9,
        }));
}

function buildClinicalFallback(input: RunQwenInput): Omit<RunQwenOutput, 'aiSource' | 'model'> {
    const concerns = input.concerns && input.concerns.length > 0 ? input.concerns : ['hyperpigmentation'];
    const hasAcne = concerns.some((c) => c.toLowerCase().includes('breakout') || c.toLowerCase().includes('acne'));
    const hasPigment = concerns.some((c) => c.toLowerCase().includes('pigment') || c.toLowerCase().includes('dark spot'));
    const hasSensitivity = concerns.some(
        (c) => c.toLowerCase().includes('sensitiv') || c.toLowerCase().includes('redness') || c.toLowerCase().includes('barrier')
    );
    const hasDryness = concerns.some((c) => c.toLowerCase().includes('dry') || c.toLowerCase().includes('flak'));

    const calculatedPigmentIndex = hasPigment ? 54 : 32;
    const calculatedBarrier: BarrierHealthStatus = hasSensitivity || hasDryness ? 'mildly_impaired' : 'intact';
    const calculatedLesions = hasAcne ? 3 : 0;

    const calculatedIngredients: string[] = [];
    if (hasPigment) calculatedIngredients.push('Azelaic Acid 10%', 'Niacinamide 4%');
    if (hasAcne) calculatedIngredients.push('Zinc PCA', 'Salicylic Acid 2%');
    if (hasSensitivity || hasDryness) calculatedIngredients.push('Ceramides NP', 'Centella Asiatica (Cica)');
    if (calculatedIngredients.length === 0) calculatedIngredients.push('Niacinamide 3%', 'Ceramides NP', 'Zinc PCA');

    const climateContext: ClimateContext = {
        temp: input.climate?.temp || '26°C',
        humidity: input.climate?.humidity || '68%',
        uv_index: input.climate?.uv_index,
        zone: input.climate?.zone || 'Tropical / Urban AC',
        location: input.climate?.location,
    };

    const qwenRawJson: QwenScanOutput = {
        hyperpigmentation_index: calculatedPigmentIndex,
        hyperpigmentation_regions: [
            {
                id: `anno_ai_hp_${Date.now()}`,
                label: hasPigment ? 'Post-Inflammatory Hyperpigmentation (PIH)' : 'Even Tone Profile',
                type: 'hyperpigmentation',
                x: 35,
                y: 42,
                width: 14,
                height: 12,
                severity: hasPigment ? 'moderate' : 'mild',
                confidence: 0.94,
            },
            {
                id: `anno_ai_red_${Date.now()}`,
                label: hasSensitivity ? 'Mid-Cheek Erythema / Barrier Redness' : 'Balanced Midface',
                type: 'barrier_redness',
                x: 52,
                y: 50,
                width: 16,
                height: 14,
                severity: hasSensitivity ? 'mild' : undefined,
                confidence: 0.89,
            },
        ],
        barrier_health_status: calculatedBarrier,
        active_lesion_count: calculatedLesions,
        recommended_ingredients: Array.from(new Set(calculatedIngredients)).slice(0, 4),
        climate_context: climateContext,
        skinType: {
            friendlyName: hasAcne && hasPigment ? 'Melanin-Rich, Blemish-Prone' : 'Combination, Barrier-Sensitive',
            simpleSummary: hasPigment
                ? 'Localized post-inflammatory pigment on lateral cheek with underlying barrier resilience.'
                : 'Balanced skin texture with stable cutaneous barrier.',
        },
    };

    return {
        qwenRawJson,
        hyperpigmentationIndex: calculatedPigmentIndex,
        barrierHealthStatus: calculatedBarrier,
        activeLesionCount: calculatedLesions,
        recommendedIngredients: qwenRawJson.recommended_ingredients,
        climateContext,
    };
}

/**
 * Runs OpenRouter Qwen Vision skin inference for both trainee check-ins and
 * Admin Training Studio calibration, falling back safely if OpenRouter is unreachable.
 */
export async function runQwenSkinAnalysis(input: RunQwenInput): Promise<RunQwenOutput> {
    const apiKey = process.env.OPENROUTER_API_KEY;
    const model = process.env.OPENROUTER_MODEL || 'qwen/qwen-2.5-vl-72b-instruct';
    const dayNumber = input.dayNumber ?? 1;

    const imageUrls = [input.images?.front, input.images?.left, input.images?.right].filter(isRemoteOrDataImage);

    if (apiKey && imageUrls.length > 0) {
        const systemPrompt = `You are SHYNNE's expert clinical skin AI vision model.
You evaluate facial camera photos (Front, Left 45°, Right 45°) to deliver honest, friendly skincare guidance with precise normalized spatial coordinates (0-100 percentage box coordinates).
You do NOT diagnose medical diseases.

Respond ONLY with valid JSON matching this schema:
{
  "hyperpigmentation_index": 48,
  "hyperpigmentation_regions": [
    {
      "id": "hp-1",
      "label": "Left Cheek Pigment",
      "type": "hyperpigmentation",
      "x": 28,
      "y": 42,
      "width": 16,
      "height": 14,
      "severity": "mild",
      "note": "Localized post-inflammatory pigment patch",
      "confidence": 0.94
    }
  ],
  "barrier_health_status": "mildly_impaired",
  "active_lesion_count": 3,
  "active_lesions": [
    {
      "id": "ls-1",
      "label": "Right Cheek Blemish",
      "type": "lesion",
      "x": 62,
      "y": 46,
      "width": 6,
      "height": 6,
      "severity": "mild",
      "confidence": 0.91
    }
  ],
  "recommended_ingredients": ["Niacinamide (3%) + Zinc", "Azelaic Acid (10%)", "Centella Asiatica (Cica)", "Ceramides NP/AP Complex"],
  "climate_context": {
    "temp": "29°C",
    "humidity": "78%",
    "uv_index": 7,
    "zone": "Coastal Humid Air"
  },
  "confidenceScore": "96%",
  "skinType": {
    "friendlyName": "Combination with Localized Pigment",
    "simpleSummary": "Balanced barrier with post-inflammatory dark marks",
    "textureNotes": "Localized dark marks along cheek planes."
  }
}

Constraints:
- "barrier_health_status" MUST be exactly one of: "intact", "mildly_impaired", "severely_damaged".
- "hyperpigmentation_index" is an integer from 0 to 100.
- "active_lesion_count" is an integer >= 0.`;

        try {
            const userContent: any[] = [
                {
                    type: 'text',
                    text: `Analyze these facial scan image(s) for Day ${dayNumber}.
Reported concerns: ${(input.concerns || []).join(', ') || 'General skin tracking'}.
Local climate: ${input.climate?.temp || '28°C'}, ${input.climate?.humidity || '72%'} humidity, ${input.climate?.zone || 'Tropical / Urban'}${input.climate?.location ? ` (${input.climate.location})` : ''}.
${input.routineSummary ? `Reported routine/context: ${input.routineSummary}` : ''}
Return ONLY valid JSON.`,
                },
                ...imageUrls.map((url) => ({
                    type: 'image_url',
                    image_url: { url },
                })),
            ];

            const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://admin.shynne.app';
            const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': siteUrl,
                    'X-Title': 'SHYNNE Training Studio & Participant Vision Engine',
                },
                body: JSON.stringify({
                    models: [model, 'qwen/qwen-2.5-vl-72b-instruct:free', 'google/gemma-4-31b-it:free'],
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: userContent },
                    ],
                    temperature: 0.2,
                    response_format: { type: 'json_object' },
                }),
            });

            if (response.ok) {
                const payload = await response.json();
                const content = payload?.choices?.[0]?.message?.content;
                if (content) {
                    const parsed = cleanAndParseJSON(content);
                    const hpRegions = normalizeRegions(parsed.hyperpigmentation_regions, 'hyperpigmentation');
                    const lesionRegions = normalizeRegions(parsed.active_lesions, 'lesion');
                    const barrierStatus = normalizeBarrierStatus(parsed.barrier_health_status);
                    const hpIndex = Math.max(0, Math.min(100, Math.round(Number(parsed.hyperpigmentation_index) || 40)));
                    const lesionCount = Math.max(0, Math.round(Number(parsed.active_lesion_count) || lesionRegions.length));
                    const recommendedIngredients = Array.isArray(parsed.recommended_ingredients)
                        ? parsed.recommended_ingredients.filter((i: unknown) => typeof i === 'string').slice(0, 6)
                        : ['Niacinamide 4%', 'Azelaic Acid 10%', 'Ceramides NP'];

                    const climateContext: ClimateContext = {
                        temp: parsed.climate_context?.temp || input.climate?.temp || '28°C',
                        humidity: parsed.climate_context?.humidity || input.climate?.humidity || '70%',
                        uv_index: parsed.climate_context?.uv_index ?? input.climate?.uv_index,
                        zone: parsed.climate_context?.zone || input.climate?.zone || 'Tropical / Urban',
                        location: parsed.climate_context?.location || input.climate?.location,
                    };

                    const qwenRawJson: QwenScanOutput = {
                        hyperpigmentation_index: hpIndex,
                        hyperpigmentation_regions: hpRegions,
                        barrier_health_status: barrierStatus,
                        active_lesion_count: lesionCount,
                        active_lesions: lesionRegions,
                        recommended_ingredients: recommendedIngredients,
                        climate_context: climateContext,
                        confidenceScore: typeof parsed.confidenceScore === 'string' ? parsed.confidenceScore : '95%',
                        skinType: parsed.skinType,
                        barrierAnalysis: parsed.barrierAnalysis,
                        observations: parsed.observations,
                        routine: parsed.routine,
                        climateAdaptation: parsed.climateAdaptation,
                    };

                    return {
                        qwenRawJson,
                        hyperpigmentationIndex: hpIndex,
                        barrierHealthStatus: barrierStatus,
                        activeLesionCount: lesionCount,
                        recommendedIngredients,
                        climateContext,
                        aiSource: 'openrouter',
                        model: payload?.model || model,
                    };
                }
            } else {
                console.warn(`[QWEN_OPENROUTER_NOTICE] Status ${response.status}; using fallback biomarker derivation.`);
            }
        } catch (err) {
            console.warn('[QWEN_OPENROUTER_ERROR] Falling back to clinical derivation:', err);
        }
    }

    const fallback = buildClinicalFallback(input);
    return {
        ...fallback,
        aiSource: 'fallback',
        model,
    };
}
