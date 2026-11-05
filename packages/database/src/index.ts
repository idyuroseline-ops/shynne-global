import fs from 'fs';
import path from 'path';
import os from 'os';
import {
    ScanRecord,
    ProgressLogRecord,
    BarrierHealthStatus,
    TraineeSessionRecord,
    IngestedProductItem,
    TrainerProfile,
    ReviewerRecord,
    IngredientCorrelation,
    correlateRegimenWithDeltas,
} from '@shynne/types';

export { correlateRegimenWithDeltas };
export type { IngredientCorrelation };

// ---------------------------------------------------------------------------
// RESILIENT FILE-BACKED & IN-MEMORY STORE — Serverless (Netlify) & Local Safe
// ---------------------------------------------------------------------------
const memoryCache = new Map<string, Map<string, any>>();

const isServerless = Boolean(
    process.env.NETLIFY ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.VERCEL ||
    process.env.LAMBDA_TASK_ROOT
);

const DATA_DIR = process.env.DATA_DIR || (
    isServerless
        ? path.join(os.tmpdir(), 'shynne-db')
        : path.join(process.cwd(), 'data', 'db')
);

function ensureDataDir(): boolean {
    try {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, { recursive: true });
        }
        return true;
    } catch (err) {
        return false;
    }
}

function readStore<T>(filename: string): Map<string, T> {
    if (!memoryCache.has(filename)) {
        memoryCache.set(filename, new Map<string, T>());
    }
    const memStore = memoryCache.get(filename)!;

    try {
        if (ensureDataDir()) {
            const filePath = path.join(DATA_DIR, filename);
            if (fs.existsSync(filePath)) {
                const raw = fs.readFileSync(filePath, 'utf-8');
                const entries: [string, T][] = JSON.parse(raw);
                const fileStore = new Map(entries);
                for (const [k, v] of fileStore.entries()) {
                    memStore.set(k, v);
                }
            }
        }
    } catch (err) {
        // Fall back gracefully to memory cache
    }

    return memStore;
}

function writeStore<T>(filename: string, store: Map<string, T>): void {
    // Always persist to in-memory store
    memoryCache.set(filename, store);

    try {
        if (ensureDataDir()) {
            const filePath = path.join(DATA_DIR, filename);
            const entries = Array.from(store.entries());
            fs.writeFileSync(filePath, JSON.stringify(entries, null, 2), 'utf-8');
        }
    } catch (err) {
        // Silently preserve in memory if environment filesystem is read-only
    }
}

// Store file names
const SCANS_FILE       = 'scans.json';
const TRAINEES_FILE    = 'trainees.json';
const PRODUCTS_FILE    = 'products.json';
const PROGRESS_FILE    = 'progress.json';
const TRAINERS_FILE    = 'trainers.json';
const REVIEWERS_FILE   = 'reviewers.json';

// ---------------------------------------------------------------------------
// DEMO SEED — only runs once on first boot (when scans.json doesn't exist yet)
// ---------------------------------------------------------------------------
function seedLocalDemoScansIfEmpty() {
    const store = readStore<ScanRecord>(SCANS_FILE);
    if (store.size > 0) return;

    const demoUserId = 'demo-user-1';

    const day1Scan: ScanRecord = {
        _id: 'scan-demo-day-1',
        userId: demoUserId,
        dayNumber: 1,
        imageUrl: '/images/scan-before-wide.jpg',
        images: {
            front: '/images/scan-before-wide.jpg',
        },
        qwenRawJson: {
            hyperpigmentation_index: 68,
            hyperpigmentation_regions: [
                {
                    id: 'hp-1',
                    label: 'Left Cheek Melasma Patch',
                    type: 'hyperpigmentation',
                    x: 28,
                    y: 42,
                    width: 18,
                    height: 16,
                    severity: 'moderate',
                    note: 'Uneven post-inflammatory pigment patch from past breakouts',
                    confidence: 0.94,
                },
                {
                    id: 'hp-2',
                    label: 'Forehead Sun Spot Cluster',
                    type: 'hyperpigmentation',
                    x: 44,
                    y: 22,
                    width: 14,
                    height: 10,
                    severity: 'mild',
                    note: 'Surface solar lentigines',
                    confidence: 0.89,
                },
            ],
            barrier_health_status: 'mildly_impaired',
            active_lesion_count: 6,
            active_lesions: [
                {
                    id: 'ls-1',
                    type: 'lesion',
                    label: 'Right Cheek Inflammatory Papule',
                    x: 64,
                    y: 48,
                    width: 6,
                    height: 6,
                    severity: 'moderate',
                    confidence: 0.92,
                },
                {
                    id: 'ls-2',
                    type: 'lesion',
                    label: 'Chin Closed Comedone',
                    x: 48,
                    y: 72,
                    width: 5,
                    height: 5,
                    severity: 'mild',
                    confidence: 0.88,
                },
                {
                    id: 'ls-3',
                    type: 'barrier_redness',
                    label: 'Cheek Erythema Zone',
                    x: 22,
                    y: 46,
                    width: 24,
                    height: 18,
                    severity: 'moderate',
                    confidence: 0.91,
                },
            ],
            recommended_ingredients: [
                'Niacinamide (3%)',
                'Azelaic Acid (10%)',
                'Centella Asiatica (Cica)',
                'Ceramides NP/AP Complex',
            ],
            climate_context: {
                temp: '29°C',
                humidity: '78%',
                uv_index: 7,
                zone: 'Coastal Humid Air',
                location: 'Lagos',
            },
            confidenceScore: '98%',
            skinType: {
                friendlyName: 'Combination · Impaired Barrier',
                simpleSummary: 'Midday T-Zone Shine with Sensitive, Reactive Cheeks',
                textureNotes: 'Uneven surface texture with visible congestion in T-zone.',
            },
            barrierAnalysis: {
                score: 62,
                summary: 'Stratum corneum showing mild moisture permeability and localized micro-erythema.',
            },
        },
        hyperpigmentationIndex: 68,
        barrierHealthStatus: 'mildly_impaired',
        activeLesionCount: 6,
        recommendedIngredients: [
            'Niacinamide (3%)',
            'Azelaic Acid (10%)',
            'Centella Asiatica (Cica)',
            'Ceramides NP/AP Complex',
        ],
        climateContext: {
            temp: '29°C',
            humidity: '78%',
            uv_index: 7,
            zone: 'Coastal Humid Air',
            location: 'Lagos',
        },
        humanVerified: true,
        verifiedBy: 'Dr. Rose (Clinical Lead)',
        verifiedAt: new Date().toISOString(),
        cohortTag: 'Baseline-Pilot-2026',
        activeRegimen: [
            {
                id: 'prod_demo_1',
                brand: 'The Ordinary',
                productName: '10% Niacinamide + 1% Zinc Serum',
                bottleSize: '30ml',
                usageCadence: 'Both',
                activeIngredients: [
                    {
                        name: 'Niacinamide (Vitamin B3)',
                        percentage: '10%',
                        function: 'Inhibits melanosome transfer to keratinocytes and balances lipid secretion',
                        targetConcern: 'Hyperpigmentation & Surface Shine',
                    },
                    {
                        name: 'Zinc PCA',
                        percentage: '1%',
                        function: 'Anti-microbial and 5-alpha reductase inhibitor for lesion control',
                        targetConcern: 'Active Congestion & Acne',
                    },
                ],
                addedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
            },
            {
                id: 'prod_demo_2',
                brand: 'CeraVe',
                productName: 'PM Facial Moisturizing Lotion',
                bottleSize: '52ml',
                usageCadence: 'PM',
                activeIngredients: [
                    {
                        name: 'Ceramides NP/AP/EOP Complex',
                        percentage: '2%',
                        function: 'Reconstitutes intercellular lipid lamellae and seals micro-fissures',
                        targetConcern: 'Impaired Barrier & TEWL',
                    },
                    {
                        name: 'Hyaluronic Acid Multi-Molecular',
                        percentage: '1%',
                        function: 'Attracts moisture to maintain stratum corneum hydration',
                        targetConcern: 'Dehydration',
                    },
                ],
                addedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
            },
        ],
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    };

    // Write seed data to disk so it persists
    store.set(day1Scan._id, day1Scan);
    writeStore(SCANS_FILE, store);
}

// Seed on module load if the file is empty/missing
seedLocalDemoScansIfEmpty();

// --- SCANS DATA ACCESS METHODS ---

export async function getAllScans(): Promise<ScanRecord[]> {
    const store = readStore<ScanRecord>(SCANS_FILE);
    return Array.from(store.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function getScanById(id: string): Promise<ScanRecord | null> {
    const store = readStore<ScanRecord>(SCANS_FILE);
    return store.get(id) || null;
}

export async function getScansByUser(userId: string): Promise<ScanRecord[]> {
    const store = readStore<ScanRecord>(SCANS_FILE);
    return Array.from(store.values())
        .filter((s) => s.userId === userId)
        .sort((a, b) => a.dayNumber - b.dayNumber);
}

export async function getBaselineScan(userId: string): Promise<ScanRecord | null> {
    const scans = await getScansByUser(userId);
    return scans.length > 0 ? scans[0] : null;
}

export async function getLatestScan(userId: string): Promise<ScanRecord | null> {
    const scans = await getScansByUser(userId);
    return scans.length > 0 ? scans[scans.length - 1] : null;
}

export async function saveScanRecord(scan: Omit<ScanRecord, '_id' | 'createdAt'>): Promise<ScanRecord> {
    const store = readStore<ScanRecord>(SCANS_FILE);
    const record: ScanRecord = {
        ...scan,
        _id: `scan_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        createdAt: new Date().toISOString(),
    };
    store.set(record._id, record);
    writeStore(SCANS_FILE, store);
    return record;
}

export async function updateScanVerification(
    id: string,
    updates: {
        humanVerified: boolean;
        verifiedBy?: string;
        assignedTrainerId?: string;
        cohortTag?: string;
        activeRegimen?: IngestedProductItem[];
        annotationOverrides?: ScanRecord['annotationOverrides'];
    }
): Promise<ScanRecord | null> {
    const store = readStore<ScanRecord>(SCANS_FILE);
    const scan = store.get(id);
    if (!scan) return null;

    const updated: ScanRecord = {
        ...scan,
        humanVerified: updates.humanVerified,
        verifiedBy: updates.verifiedBy || scan.verifiedBy,
        assignedTrainerId: updates.assignedTrainerId !== undefined ? updates.assignedTrainerId : scan.assignedTrainerId,
        cohortTag: updates.cohortTag !== undefined ? updates.cohortTag : scan.cohortTag,
        activeRegimen: updates.activeRegimen !== undefined ? updates.activeRegimen : scan.activeRegimen,
        verifiedAt: new Date().toISOString(),
        annotationOverrides: updates.annotationOverrides
            ? { ...scan.annotationOverrides, ...updates.annotationOverrides }
            : scan.annotationOverrides,
    };

    store.set(id, updated);
    writeStore(SCANS_FILE, store);
    return updated;
}

// --- TRAINEE SESSIONS METHODS ---

export async function getAllTraineeSessions(): Promise<TraineeSessionRecord[]> {
    const store = readStore<TraineeSessionRecord>(TRAINEES_FILE);
    return Array.from(store.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function getTraineeSessionByToken(token: string): Promise<TraineeSessionRecord | null> {
    const store = readStore<TraineeSessionRecord>(TRAINEES_FILE);
    for (const session of store.values()) {
        if (session.token === token) return session;
    }
    return null;
}

export async function createTraineeSession(data: {
    traineeName: string;
    traineeRole: string;
    cohortTag: string;
    category?: string;
}): Promise<TraineeSessionRecord> {
    const store = readStore<TraineeSessionRecord>(TRAINEES_FILE);
    const token = `trn_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 5)}`;
    const session: TraineeSessionRecord = {
        sessionId: `sess_${Date.now()}`,
        traineeId: `usr_${Date.now()}`,
        token,
        traineeName: data.traineeName,
        traineeRole: data.traineeRole,
        cohortTag: data.cohortTag,
        category: data.category || 'general',
        status: 'active',
        legalConsentAccepted: false,
        createdAt: new Date().toISOString(),
        annotationsCount: 0,
    };
    store.set(session.sessionId, session);
    writeStore(TRAINEES_FILE, store);
    return session;
}

export async function acceptTraineeConsent(token: string): Promise<TraineeSessionRecord | null> {
    const store = readStore<TraineeSessionRecord>(TRAINEES_FILE);
    let target: TraineeSessionRecord | null = null;
    for (const session of store.values()) {
        if (session.token === token) { target = session; break; }
    }
    if (!target) return null;

    target.legalConsentAccepted = true;
    target.consentTimestamp = new Date().toISOString();
    store.set(target.sessionId, target);
    writeStore(TRAINEES_FILE, store);
    return target;
}

export async function endTraineeSession(sessionId: string): Promise<TraineeSessionRecord | null> {
    const store = readStore<TraineeSessionRecord>(TRAINEES_FILE);
    const session = store.get(sessionId);
    if (!session) return null;

    session.status = 'completed';
    session.endedAt = new Date().toISOString();
    store.set(sessionId, session);
    writeStore(TRAINEES_FILE, store);
    return session;
}

// --- PRODUCT INGESTION METHODS ---

const DEFAULT_PRODUCTS: IngestedProductItem[] = [
    {
        id: 'prod_demo_1',
        brand: 'The Ordinary',
        productName: '10% Niacinamide + 1% Zinc Serum',
        bottleSize: '30ml',
        usageCadence: 'Both',
        notes: 'Clinical target: melanosome inhibition & sebum control',
        activeIngredients: [
            {
                name: 'Niacinamide (Vitamin B3)',
                percentage: '10%',
                function: 'Inhibits melanosome transfer to keratinocytes and balances lipid secretion',
                targetConcern: 'Hyperpigmentation & Surface Shine',
            },
            {
                name: 'Zinc PCA',
                percentage: '1%',
                function: 'Anti-microbial and 5-alpha reductase inhibitor for lesion control',
                targetConcern: 'Active Congestion & Acne',
            },
        ],
        addedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'prod_demo_2',
        brand: 'CeraVe',
        productName: 'PM Facial Moisturizing Lotion',
        bottleSize: '52ml',
        usageCadence: 'PM',
        notes: 'Barrier reinforcement vehicle',
        activeIngredients: [
            {
                name: 'Ceramides NP/AP/EOP Complex',
                percentage: '2%',
                function: 'Reconstitutes intercellular lipid lamellae and seals micro-fissures',
                targetConcern: 'Impaired Barrier & TEWL',
            },
            {
                name: 'Hyaluronic Acid Multi-Molecular',
                percentage: '1%',
                function: 'Attracts moisture to maintain stratum corneum hydration',
                targetConcern: 'Dehydration',
            },
        ],
        addedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'prod_demo_3',
        brand: 'Skinoren',
        productName: '20% Azelaic Acid Therapeutic Cream',
        bottleSize: '30ml',
        usageCadence: 'AM',
        notes: 'Potent tyrosinase blocker',
        activeIngredients: [
            {
                name: 'Azelaic Acid',
                percentage: '20%',
                function: 'Selectively targets hyperactive melanocytes and soothes post-acne erythema',
                targetConcern: 'Melasma & Post-Inflammatory Marks',
            },
        ],
        addedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    },
];

function seedDefaultProductsIfEmpty() {
    const store = readStore<IngestedProductItem>(PRODUCTS_FILE);
    if (store.size > 0) return;
    for (const p of DEFAULT_PRODUCTS) {
        store.set(p.id, p);
    }
    writeStore(PRODUCTS_FILE, store);
}

seedDefaultProductsIfEmpty();

export async function getAllIngestedProducts(): Promise<IngestedProductItem[]> {
    seedDefaultProductsIfEmpty();
    const store = readStore<IngestedProductItem>(PRODUCTS_FILE);
    return Array.from(store.values()).sort(
        (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
    );
}

export async function saveIngestedProduct(
    product: Omit<IngestedProductItem, 'id' | 'addedAt'>
): Promise<IngestedProductItem> {
    const store = readStore<IngestedProductItem>(PRODUCTS_FILE);
    const record: IngestedProductItem = {
        ...product,
        id: `prod_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        addedAt: new Date().toISOString(),
    };
    store.set(record.id, record);
    writeStore(PRODUCTS_FILE, store);
    return record;
}

// --- TRAINER PROFILE METHODS ---

const DEFAULT_TRAINERS: TrainerProfile[] = [
    {
        id: 'trainer_default_1',
        name: 'Dr. Rose',
        role: 'Lead Clinician',
        initials: 'DR',
        color: 'bg-rose-500',
        cohortTags: ['Baseline-Pilot-2026', 'Cohort-2026-Batch-1'],
        isActive: true,
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'trainer_default_2',
        name: 'Esthetician Sarah',
        role: 'Licensed Esthetician',
        initials: 'ES',
        color: 'bg-amber-500',
        cohortTags: ['Cohort-2026-Batch-2'],
        isActive: true,
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    },
];

function seedDefaultTrainersIfEmpty() {
    const store = readStore<TrainerProfile>(TRAINERS_FILE);
    if (store.size > 0) return;
    for (const t of DEFAULT_TRAINERS) {
        store.set(t.id, t);
    }
    writeStore(TRAINERS_FILE, store);
}

seedDefaultTrainersIfEmpty();

export async function getAllTrainers(): Promise<TrainerProfile[]> {
    const store = readStore<TrainerProfile>(TRAINERS_FILE);
    return Array.from(store.values()).sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
}

export async function getTrainerById(id: string): Promise<TrainerProfile | null> {
    const store = readStore<TrainerProfile>(TRAINERS_FILE);
    return store.get(id) || null;
}

export async function createTrainer(data: Omit<TrainerProfile, 'id' | 'createdAt'>): Promise<TrainerProfile> {
    const store = readStore<TrainerProfile>(TRAINERS_FILE);
    const trainer: TrainerProfile = {
        ...data,
        id: `trainer_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        createdAt: new Date().toISOString(),
    };
    store.set(trainer.id, trainer);
    writeStore(TRAINERS_FILE, store);
    return trainer;
}

export async function updateTrainer(id: string, updates: Partial<Omit<TrainerProfile, 'id' | 'createdAt'>>): Promise<TrainerProfile | null> {
    const store = readStore<TrainerProfile>(TRAINERS_FILE);
    const trainer = store.get(id);
    if (!trainer) return null;
    const updated = { ...trainer, ...updates };
    store.set(id, updated);
    writeStore(TRAINERS_FILE, store);
    return updated;
}

// --- REVIEWER WORKBENCH METHODS ---

const DEFAULT_REVIEWERS: ReviewerRecord[] = [
    {
        id: 'rev_default_1',
        name: 'Clinical Reviewer 01',
        title: 'Lead Evaluator',
        token: 'rev_evaluator_alpha_921',
        isActive: true,
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        reviewsCount: 12,
    },
    {
        id: 'rev_default_2',
        name: 'Licensed Esthetician',
        title: 'Skin Barrier Specialist',
        token: 'rev_esthetician_beta_418',
        isActive: true,
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        reviewsCount: 8,
    },
];

function seedDefaultReviewersIfEmpty() {
    const store = readStore<ReviewerRecord>(REVIEWERS_FILE);
    if (store.size > 0) return;
    for (const r of DEFAULT_REVIEWERS) {
        store.set(r.id, r);
    }
    writeStore(REVIEWERS_FILE, store);
}

seedDefaultReviewersIfEmpty();

export async function getAllReviewers(): Promise<ReviewerRecord[]> {
    seedDefaultReviewersIfEmpty();
    const store = readStore<ReviewerRecord>(REVIEWERS_FILE);
    return Array.from(store.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function getReviewerByToken(token: string): Promise<ReviewerRecord | null> {
    seedDefaultReviewersIfEmpty();
    const store = readStore<ReviewerRecord>(REVIEWERS_FILE);
    for (const reviewer of store.values()) {
        if (reviewer.token === token && reviewer.isActive) return reviewer;
    }
    return null;
}

export async function createReviewer(data: {
    name: string;
    title: string;
    email?: string;
    assignedCohorts?: string[];
}): Promise<ReviewerRecord> {
    seedDefaultReviewersIfEmpty();
    const store = readStore<ReviewerRecord>(REVIEWERS_FILE);
    const token = `rev_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 6)}`;
    const reviewer: ReviewerRecord = {
        id: `rev_${Date.now()}`,
        name: data.name.trim(),
        title: data.title.trim() || 'Clinical Reviewer',
        token,
        email: data.email?.trim(),
        isActive: true,
        assignedCohorts: data.assignedCohorts || ['Cohort-2026-Batch-1'],
        createdAt: new Date().toISOString(),
        reviewsCount: 0,
    };
    store.set(reviewer.id, reviewer);
    writeStore(REVIEWERS_FILE, store);
    return reviewer;
}

export async function updateReviewer(id: string, updates: Partial<ReviewerRecord>): Promise<ReviewerRecord | null> {
    const store = readStore<ReviewerRecord>(REVIEWERS_FILE);
    const rev = store.get(id);
    if (!rev) return null;
    const updated = { ...rev, ...updates };
    store.set(id, updated);
    writeStore(REVIEWERS_FILE, store);
    return updated;
}

export async function deleteReviewer(id: string): Promise<boolean> {
    const store = readStore<ReviewerRecord>(REVIEWERS_FILE);
    const deleted = store.delete(id);
    if (deleted) writeStore(REVIEWERS_FILE, store);
    return deleted;
}

// --- CLOUDINARY MEDIA SERVICE ---

export async function uploadScanImage(
    imageDataOrBase64: string,
    options: {
        userId?: string;
        tag?: 'front' | 'left' | 'right' | 'baseline';
        dayNumber?: number;
    } = {}
) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    const cloudinaryUrl = process.env.CLOUDINARY_URL;

    const hasCloudinaryCredentials = Boolean(cloudinaryUrl || (cloudName && apiKey && apiSecret));

    if (hasCloudinaryCredentials) {
        try {
            const cloudinaryModule = await import('cloudinary');
            const cloudinary = cloudinaryModule.v2;

            if (cloudinaryUrl) {
                cloudinary.config({ cloudinary_url: cloudinaryUrl });
            } else {
                cloudinary.config({
                    cloud_name: cloudName,
                    api_key: apiKey,
                    api_secret: apiSecret,
                    secure: true,
                });
            }

            const folder = `shynne/scans/${options.userId || 'anonymous'}`;
            const uploadRes = await cloudinary.uploader.upload(imageDataOrBase64, {
                folder,
                public_id: `${options.tag || 'scan'}_day${options.dayNumber ?? 1}_${Date.now()}`,
                transformation: [{ quality: 'auto:eco', fetch_format: 'webp' }],
            });

            return {
                url: uploadRes.secure_url,
                publicId: uploadRes.public_id,
                width: uploadRes.width,
                height: uploadRes.height,
                format: uploadRes.format,
            };
        } catch (cloudErr) {
            console.warn('[CLOUDINARY_UPLOAD_WARN] Falling back to persistent local storage.', cloudErr);
        }
    }

    return {
        url: imageDataOrBase64,
        isLocalFallback: true,
    };
}

