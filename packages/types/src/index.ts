export type BarrierHealthStatus = 'intact' | 'mildly_impaired' | 'severely_damaged';

export interface SpatialRegion {
    id: string;
    label: string; // e.g. 'Left Cheek Redness', 'Forehead Hyperpigmentation'
    type: 'hyperpigmentation' | 'lesion' | 'barrier_redness';
    x: number; // percentage 0 - 100
    y: number; // percentage 0 - 100
    width: number; // percentage 0 - 100
    height: number; // percentage 0 - 100
    severity?: 'mild' | 'moderate' | 'severe' | 'prominent';
    note?: string;
    confidence?: number;
}

export interface ClimateContext {
    temp: string;
    humidity: string;
    uv_index?: number;
    zone?: string;
    location?: string;
}

export interface QwenScanOutput {
    // 1. Structured requirements
    hyperpigmentation_index: number; // 0 - 100
    hyperpigmentation_regions: SpatialRegion[];
    barrier_health_status: BarrierHealthStatus;
    active_lesion_count: number;
    active_lesions?: SpatialRegion[];
    recommended_ingredients: string[];
    climate_context: ClimateContext;

    // 2. Client UX & Routine guidance (backwards compatible)
    confidenceScore?: string;
    skinType?: {
        friendlyName?: string;
        simpleSummary?: string;
        textureNotes?: string;
        baumannCode?: string;
        fitzpatrick?: string;
    };
    barrierAnalysis?: {
        score?: number;
        summary?: string;
    };
    observations?: Array<{
        label: string;
        value: string;
        detail: string;
    }>;
    routine?: {
        morning?: Array<{
            step: string;
            ingredient?: string;
            name?: string;
            purpose: string;
        }>;
        evening?: Array<{
            step: string;
            ingredient?: string;
            name?: string;
            purpose: string;
        }>;
    };
    climateAdaptation?: string;
}

export interface TraineeProfile {
    id: string;
    name: string;
    role: 'Licensed Esthetician' | 'Dermatologist' | 'Clinical Reviewer' | 'Brand Partner';
    email?: string;
    avatarUrl?: string;
    legalConsentAccepted: boolean;
    consentTimestamp?: string;
    consentIp?: string;
    cohortId?: string;
}

export interface TrainerProfile {
    id: string;
    name: string;
    role: 'Lead Clinician' | 'Licensed Esthetician' | 'Dermatologist' | 'Clinical Reviewer' | 'Brand Partner';
    initials: string;           // e.g. "DR" for Dr. Rose — shown in avatar badge
    color: string;              // Tailwind bg color class e.g. "bg-rose-500"
    cohortTags: string[];       // The cohort(s) this trainer is assigned to
    email?: string;
    isActive: boolean;
    createdAt: string;
}

export interface TraineeSessionRecord {
    sessionId: string;
    traineeId: string;
    token: string;
    traineeName: string;
    traineeRole: string;
    cohortTag: string;
    category?: 'acne' | 'product_user' | 'hyperpigmentation' | 'barrier' | 'general' | string;
    status: 'active' | 'completed' | 'revoked';
    legalConsentAccepted: boolean;
    consentTimestamp?: string;
    createdAt: string;
    endedAt?: string;
    annotationsCount: number;
    savedRoutine?: Array<{
        brand: string;
        name: string;
        cadence: 'AM' | 'PM' | 'Both';
        frequency?: string;
    }>;
}

export interface ReviewerRecord {
    id: string;
    name: string;
    title: string;
    token: string;
    email?: string;
    isActive: boolean;
    assignedCohorts?: string[];
    createdAt: string;
    lastActiveAt?: string;
    reviewsCount?: number;
}

export interface IngestedProductItem {
    id: string;
    brand: string;
    productName: string;
    bottleSize: string; // e.g. "30ml", "50ml", "100ml"
    labelImageUrl?: string;
    activeIngredients: Array<{
        name: string;
        percentage?: string;
        function: string;
        targetConcern: string;
    }>;
    allIngredientsList?: string[];
    usageCadence: 'AM' | 'PM' | 'Both';
    notes?: string;
    addedAt: string;
}

export interface ScanRecord {
    _id: string;
    userId: string;
    traineeId?: string;
    token?: string;
    dayNumber: number;
    imageUrl: string; // Cloudinary CDN URL or persistent fallback
    images?: {
        front?: string;
        left?: string;
        right?: string;
    };
    qwenRawJson: QwenScanOutput;
    hyperpigmentationIndex: number;
    barrierHealthStatus: BarrierHealthStatus;
    activeLesionCount: number;
    recommendedIngredients: string[];
    climateContext: ClimateContext;
    humanVerified: boolean;
    verifiedAt?: string | null;
    verifiedBy?: string | null;
    assignedTrainerId?: string;
    cohortTag?: string;
    activeRegimen?: IngestedProductItem[];
    annotationOverrides?: {
        hyperpigmentation_index?: number;
        barrier_health_status?: BarrierHealthStatus;
        active_lesion_count?: number;
        regions?: SpatialRegion[];
        recommended_ingredients?: string[];
        reviewer_notes?: string;
    };
    deltas?: MetricDeltas;
    createdAt: string;
}

export interface MetricDeltas {
    hyperpigmentationDiff: number; // e.g. -12 (-12%)
    hyperpigmentationPercentChange: number;
    barrierStatusChange: {
        from: BarrierHealthStatus;
        to: BarrierHealthStatus;
        label: string; // e.g. "Shifted from Mildly Impaired ➔ Restored"
        improved: boolean;
    };
    lesionCountDiff: number; // e.g. -4
    daysElapsed: number;
    summary: string;
    insights: string[];
}

export interface ProgressLogRecord {
    _id: string;
    userId: string;
    scanId: string;
    dayNumber: number;
    metricDeltasJson: MetricDeltas;
    createdAt: string;
}

// Annotation format for COCO dataset exporter
export interface CocoDatasetExport {
    info: {
        description: string;
        version: string;
        year: number;
        contributor: string;
        date_created: string;
    };
    categories: Array<{
        id: number;
        name: string;
        supercategory: string;
    }>;
    images: Array<{
        id: number;
        file_name: string;
        width: number;
        height: number;
        date_captured: string;
        day_number: number;
        user_id: string;
    }>;
    annotations: Array<{
        id: number;
        image_id: number;
        category_id: number;
        bbox: [number, number, number, number]; // [x, y, width, height] normalized or absolute
        area: number;
        iscrowd: number;
        confidence: number;
        metadata?: any;
    }>;
}

export interface YoloAnnotationItem {
    imageFileName: string;
    imageUrl: string;
    annotations: Array<{
        classId: number;
        className: string;
        xCenter: number; // 0.0 - 1.0
        yCenter: number; // 0.0 - 1.0
        width: number; // 0.0 - 1.0
        height: number; // 0.0 - 1.0
    }>;
}

export interface IngredientCorrelation {
    ingredientName: string;
    percentage?: string;
    function: string;
    productName: string;
    brand: string;
    correlationType: 'pigment_fading' | 'barrier_repair' | 'lesion_clearance' | 'potential_irritant' | 'soothing_neutral';
    impactScore: string;
    clinicalEvidence: string;
}

export function correlateRegimenWithDeltas(
    scan: ScanRecord,
    regimen: IngestedProductItem[] = []
): IngredientCorrelation[] {
    const correlations: IngredientCorrelation[] = [];
    const items = regimen.length > 0 ? regimen : (scan.activeRegimen || []);
    if (!items || items.length === 0) return correlations;

    const hpIndex = scan.annotationOverrides?.hyperpigmentation_index ?? scan.hyperpigmentationIndex;
    const barrier = scan.annotationOverrides?.barrier_health_status ?? scan.barrierHealthStatus;
    const lesionCount = scan.annotationOverrides?.active_lesion_count ?? scan.activeLesionCount;

    for (const product of items) {
        for (const active of product.activeIngredients || []) {
            const nameLower = active.name.toLowerCase();

            if (
                nameLower.includes('niacinamide') ||
                nameLower.includes('azelaic') ||
                nameLower.includes('tranexamic') ||
                nameLower.includes('vitamin c') ||
                nameLower.includes('ascorbic') ||
                nameLower.includes('kojic') ||
                nameLower.includes('arbutin')
            ) {
                correlations.push({
                    ingredientName: active.name,
                    percentage: active.percentage,
                    function: active.function,
                    productName: product.productName,
                    brand: product.brand,
                    correlationType: 'pigment_fading',
                    impactScore: hpIndex < 60 ? 'Positive Clearance Correlation' : 'Pending Baseline Cycle (14-28d)',
                    clinicalEvidence: `Inhibits melanosome transfer and tyrosinase synthesis. Correlated with HP index (${hpIndex}/100).`,
                });
            } else if (
                nameLower.includes('ceramide') ||
                nameLower.includes('cica') ||
                nameLower.includes('centella') ||
                nameLower.includes('panthenol') ||
                nameLower.includes('hyaluronic') ||
                nameLower.includes('squalane') ||
                nameLower.includes('madecassoside')
            ) {
                correlations.push({
                    ingredientName: active.name,
                    percentage: active.percentage,
                    function: active.function,
                    productName: product.productName,
                    brand: product.brand,
                    correlationType: 'barrier_repair',
                    impactScore: barrier === 'intact' ? 'Stratum Corneum Restored' : 'Active Rebuilding',
                    clinicalEvidence: `Reinforces intercellular lipid lamellae and prevents transepidermal water loss. Current state: ${barrier}.`,
                });
            } else if (
                nameLower.includes('salicylic') ||
                nameLower.includes('bha') ||
                nameLower.includes('zinc') ||
                nameLower.includes('tea tree') ||
                nameLower.includes('benzoyl') ||
                nameLower.includes('sulfur')
            ) {
                correlations.push({
                    ingredientName: active.name,
                    percentage: active.percentage,
                    function: active.function,
                    productName: product.productName,
                    brand: product.brand,
                    correlationType: 'lesion_clearance',
                    impactScore: lesionCount <= 3 ? 'Surface Comedone Reduction' : 'Active Anti-Inflammatory',
                    clinicalEvidence: `Lipophilic keratolytic action unclogs infundibulum follicles. Monitored active lesions: ${lesionCount}.`,
                });
            } else if (
                nameLower.includes('glycolic') ||
                nameLower.includes('retinol') ||
                nameLower.includes('retinoid') ||
                nameLower.includes('tretinoin') ||
                nameLower.includes('lactic')
            ) {
                const isBarrierStressed = barrier === 'severely_damaged' || barrier === 'mildly_impaired';
                correlations.push({
                    ingredientName: active.name,
                    percentage: active.percentage,
                    function: active.function,
                    productName: product.productName,
                    brand: product.brand,
                    correlationType: isBarrierStressed ? 'potential_irritant' : 'pigment_fading',
                    impactScore: isBarrierStressed ? 'Caution: Barrier Permeable' : 'Cell Turnover Catalyst',
                    clinicalEvidence: isBarrierStressed
                        ? `Elevated epidermal penetration due to ${barrier} barrier; review application cadence.`
                        : `Accelerates desquamation to release oxidized keratinocytes.`,
                });
            } else {
                correlations.push({
                    ingredientName: active.name,
                    percentage: active.percentage,
                    function: active.function,
                    productName: product.productName,
                    brand: product.brand,
                    correlationType: 'soothing_neutral',
                    impactScore: 'Supportive Vehicle',
                    clinicalEvidence: active.function || 'General antioxidant and protective skin conditioner.',
                });
            }
        }
    }

    return correlations;
}

