import { ScanRecord, ProgressLogRecord, BarrierHealthStatus, TraineeSessionRecord, IngestedProductItem } from '@shynne/types';

// In-Memory & Local JSON Store
const localScansStore: Map<string, ScanRecord> = new Map();
const localProgressLogsStore: Map<string, ProgressLogRecord> = new Map();
const localTraineeSessionsStore: Map<string, TraineeSessionRecord> = new Map();
const localProductsStore: Map<string, IngestedProductItem> = new Map();

// Helper to seed demo baseline and Day 7 scans for instant local testing
function seedLocalDemoScansIfEmpty() {
    if (localScansStore.size > 0) return;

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
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    };

    localScansStore.set(day1Scan._id, day1Scan);
}

// Ensure demo data is seeded
seedLocalDemoScansIfEmpty();

// --- SCANS DATA ACCESS METHODS ---

export async function getAllScans(): Promise<ScanRecord[]> {
    seedLocalDemoScansIfEmpty();
    return Array.from(localScansStore.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function getScanById(id: string): Promise<ScanRecord | null> {
    seedLocalDemoScansIfEmpty();
    return localScansStore.get(id) || null;
}

export async function getScansByUser(userId: string): Promise<ScanRecord[]> {
    seedLocalDemoScansIfEmpty();
    return Array.from(localScansStore.values())
        .filter((s) => s.userId === userId)
        .sort((a, b) => a.dayNumber - b.dayNumber);
}

export async function getBaselineScan(userId: string): Promise<ScanRecord | null> {
    seedLocalDemoScansIfEmpty();
    const scans = await getScansByUser(userId);
    return scans.length > 0 ? scans[0] : null;
}

export async function getLatestScan(userId: string): Promise<ScanRecord | null> {
    seedLocalDemoScansIfEmpty();
    const scans = await getScansByUser(userId);
    return scans.length > 0 ? scans[scans.length - 1] : null;
}

export async function saveScanRecord(scan: Omit<ScanRecord, '_id' | 'createdAt'>): Promise<ScanRecord> {
    const record: ScanRecord = {
        ...scan,
        _id: `scan_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        createdAt: new Date().toISOString(),
    };
    localScansStore.set(record._id, record);
    return record;
}

export async function updateScanVerification(
    id: string,
    updates: {
        humanVerified: boolean;
        verifiedBy?: string;
        annotationOverrides?: ScanRecord['annotationOverrides'];
    }
): Promise<ScanRecord | null> {
    const scan = localScansStore.get(id);
    if (!scan) return null;

    const updated: ScanRecord = {
        ...scan,
        humanVerified: updates.humanVerified,
        verifiedBy: updates.verifiedBy || scan.verifiedBy,
        verifiedAt: new Date().toISOString(),
        annotationOverrides: updates.annotationOverrides
            ? { ...scan.annotationOverrides, ...updates.annotationOverrides }
            : scan.annotationOverrides,
    };

    localScansStore.set(id, updated);
    return updated;
}

// --- TRAINEE SESSIONS METHODS ---

export async function getAllTraineeSessions(): Promise<TraineeSessionRecord[]> {
    return Array.from(localTraineeSessionsStore.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function getTraineeSessionByToken(token: string): Promise<TraineeSessionRecord | null> {
    for (const session of localTraineeSessionsStore.values()) {
        if (session.token === token) return session;
    }
    return null;
}

export async function createTraineeSession(data: {
    traineeName: string;
    traineeRole: string;
    cohortTag: string;
}): Promise<TraineeSessionRecord> {
    const token = `trn_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 5)}`;
    const session: TraineeSessionRecord = {
        sessionId: `sess_${Date.now()}`,
        traineeId: `usr_${Date.now()}`,
        token,
        traineeName: data.traineeName,
        traineeRole: data.traineeRole,
        cohortTag: data.cohortTag,
        status: 'active',
        legalConsentAccepted: false,
        createdAt: new Date().toISOString(),
        annotationsCount: 0,
    };
    localTraineeSessionsStore.set(session.sessionId, session);
    return session;
}

export async function acceptTraineeConsent(token: string): Promise<TraineeSessionRecord | null> {
    const session = await getTraineeSessionByToken(token);
    if (!session) return null;

    session.legalConsentAccepted = true;
    session.consentTimestamp = new Date().toISOString();
    localTraineeSessionsStore.set(session.sessionId, session);
    return session;
}

export async function endTraineeSession(sessionId: string): Promise<TraineeSessionRecord | null> {
    const session = localTraineeSessionsStore.get(sessionId);
    if (!session) return null;

    session.status = 'completed';
    session.endedAt = new Date().toISOString();
    localTraineeSessionsStore.set(sessionId, session);
    return session;
}

// --- PRODUCT INGESTION METHODS ---

export async function getAllIngestedProducts(): Promise<IngestedProductItem[]> {
    return Array.from(localProductsStore.values()).sort(
        (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
    );
}

export async function saveIngestedProduct(
    product: Omit<IngestedProductItem, 'id' | 'addedAt'>
): Promise<IngestedProductItem> {
    const record: IngestedProductItem = {
        ...product,
        id: `prod_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        addedAt: new Date().toISOString(),
    };
    localProductsStore.set(record.id, record);
    return record;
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

