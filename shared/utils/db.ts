import { ScanRecord, ProgressLogRecord, BarrierHealthStatus } from '../types/scan-progress';

// In-Memory / Local Store for frictionless testing on Desktop & Phone
const localScansStore: Map<string, ScanRecord> = new Map();
const localProgressLogsStore: Map<string, ProgressLogRecord> = new Map();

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
                friendlyName: 'Combination T-Zone with Barrier Redness & Active Blemishes',
                simpleSummary: 'Oily & Sensitive · Breakout-Prone',
                textureNotes: 'Noticeable surface bumps along cheeks with active redness around old acne spots.',
            },
            barrierAnalysis: {
                score: 58,
                summary: 'Moisture barrier is mildly compromised by heat and oil buildup. Needs soothing cica and barrier mortar lipids.',
            },
        },
        hyperpigmentationIndex: 68,
        barrierHealthStatus: 'mildly_impaired',
        activeLesionCount: 6,
        recommendedIngredients: ['Niacinamide (3%)', 'Azelaic Acid (10%)', 'Centella Asiatica', 'Ceramides NP/AP'],
        climateContext: {
            temp: '29°C',
            humidity: '78%',
            uv_index: 7,
            zone: 'Coastal Humid Air',
            location: 'Lagos',
        },
        humanVerified: true,
        verifiedAt: new Date(Date.now() - 7 * 86400000).toISOString(),
        verifiedBy: 'Dr. Rossie (Lead Esthetician)',
        createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    };

    const day7Scan: ScanRecord = {
        _id: 'scan-demo-day-7',
        userId: demoUserId,
        dayNumber: 7,
        imageUrl: '/images/scan-after-wide.jpg',
        images: {
            front: '/images/scan-after-wide.jpg',
        },
        qwenRawJson: {
            hyperpigmentation_index: 56,
            hyperpigmentation_regions: [
                {
                    id: 'hp-1-d7',
                    label: 'Left Cheek Melasma Patch (Fading)',
                    type: 'hyperpigmentation',
                    x: 29,
                    y: 43,
                    width: 15,
                    height: 13,
                    severity: 'mild',
                    note: 'Visible edge softening and pigment dispersion under Azelaic Acid',
                    confidence: 0.95,
                },
            ],
            barrier_health_status: 'intact',
            active_lesion_count: 2,
            active_lesions: [
                {
                    id: 'ls-1-d7',
                    type: 'lesion',
                    label: 'Right Cheek Residual Spot',
                    x: 64,
                    y: 48,
                    width: 4,
                    height: 4,
                    severity: 'mild',
                    confidence: 0.89,
                },
            ],
            recommended_ingredients: [
                'Niacinamide (3%)',
                'Plant Squalane',
                'Mineral SPF 50+',
            ],
            climate_context: {
                temp: '30°C',
                humidity: '75%',
                uv_index: 6,
                zone: 'Coastal Humid Air',
                location: 'Lagos',
            },
            confidenceScore: '99%',
            skinType: {
                friendlyName: 'Calmed Barrier · Restored Clarity',
                simpleSummary: 'Balanced & Soothed',
                textureNotes: 'Significant smoothing of cheek bumps. Erythema has settled.',
            },
            barrierAnalysis: {
                score: 84,
                summary: 'Stratum corneum lipid integrity restored. Water retention improved.',
            },
        },
        hyperpigmentationIndex: 56,
        barrierHealthStatus: 'intact',
        activeLesionCount: 2,
        recommendedIngredients: ['Niacinamide (3%)', 'Plant Squalane', 'Mineral SPF 50+'],
        climateContext: {
            temp: '30°C',
            humidity: '75%',
            uv_index: 6,
            zone: 'Coastal Humid Air',
            location: 'Lagos',
        },
        humanVerified: false,
        createdAt: new Date().toISOString(),
    };

    localScansStore.set(day1Scan._id, day1Scan);
    localScansStore.set(day7Scan._id, day7Scan);
}

// Seed on module initialization
seedLocalDemoScansIfEmpty();

// Database Helper
async function getMongoDb() {
    const uri = process.env.MONGODB_URI;
    if (!uri) return null;

    try {
        const { MongoClient } = await import('mongodb');
        const client = new MongoClient(uri);
        await client.connect();
        return client.db(process.env.MONGODB_DB_NAME || 'shynne');
    } catch (err) {
        console.warn('[MONGODB_CONNECT_NOTICE] MongoDB connection error, falling back to local memory store:', err);
        return null;
    }
}

export async function saveScanRecord(
    scanData: Omit<ScanRecord, '_id' | 'createdAt'>
): Promise<ScanRecord> {
    const db = await getMongoDb();
    const newId = `scan_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const createdAt = new Date().toISOString();

    const record: ScanRecord = {
        _id: newId,
        createdAt,
        ...scanData,
    };

    if (db) {
        try {
            await db.collection('scans').insertOne({
                ...record,
                _id: newId as any,
                createdAt: new Date(createdAt),
            });
            return record;
        } catch (err) {
            console.error('[MONGODB_SAVE_SCAN_ERROR] Failed to save in Mongo, caching locally:', err);
        }
    }

    localScansStore.set(newId, record);
    return record;
}

export async function getScansByUser(userId: string): Promise<ScanRecord[]> {
    seedLocalDemoScansIfEmpty();
    const db = await getMongoDb();

    if (db) {
        try {
            const results = await db
                .collection('scans')
                .find({ userId })
                .sort({ dayNumber: 1, createdAt: 1 })
                .toArray();
            if (results && results.length > 0) {
                return results.map((r: any) => ({
                    ...r,
                    _id: r._id.toString(),
                    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
                }));
            }
        } catch (err) {
            console.error('[MONGODB_GET_SCANS_ERROR]', err);
        }
    }

    // Local fallback
    const all = Array.from(localScansStore.values());
    const userScans = all.filter((s) => s.userId === userId || userId === 'demo-user-1' || userId === 'all');
    return userScans.sort((a, b) => a.dayNumber - b.dayNumber);
}

export async function getBaselineScan(userId: string): Promise<ScanRecord | null> {
    const scans = await getScansByUser(userId);
    if (!scans.length) return null;
    return scans.find((s) => s.dayNumber === 1) || scans[0];
}

export async function getLatestScan(userId: string): Promise<ScanRecord | null> {
    const scans = await getScansByUser(userId);
    if (!scans.length) return null;
    return scans[scans.length - 1];
}

export async function getScanById(scanId: string): Promise<ScanRecord | null> {
    seedLocalDemoScansIfEmpty();
    const db = await getMongoDb();

    if (db) {
        try {
            const result = await db.collection('scans').findOne({ _id: scanId as any });
            if (result) {
                return {
                    ...result,
                    _id: result._id.toString(),
                    createdAt: new Date(result.createdAt).toISOString(),
                } as any;
            }
        } catch (err) {
            console.error('[MONGODB_GET_SCAN_ID_ERROR]', err);
        }
    }

    return localScansStore.get(scanId) || null;
}

export async function updateScanVerification(
    scanId: string,
    updates: {
        humanVerified: boolean;
        verifiedBy?: string;
        annotationOverrides?: any;
    }
): Promise<ScanRecord | null> {
    seedLocalDemoScansIfEmpty();
    const db = await getMongoDb();
    const verifiedAt = updates.humanVerified ? new Date().toISOString() : null;

    if (db) {
        try {
            await db.collection('scans').updateOne(
                { _id: scanId as any },
                {
                    $set: {
                        humanVerified: updates.humanVerified,
                        verifiedBy: updates.verifiedBy || 'SHYNNE Clinician',
                        verifiedAt: verifiedAt ? new Date(verifiedAt) : null,
                        annotationOverrides: updates.annotationOverrides,
                    },
                }
            );
        } catch (err) {
            console.error('[MONGODB_UPDATE_VERIFY_ERROR]', err);
        }
    }

    const local = localScansStore.get(scanId);
    if (local) {
        local.humanVerified = updates.humanVerified;
        local.verifiedBy = updates.verifiedBy || 'SHYNNE Clinician';
        local.verifiedAt = verifiedAt;
        if (updates.annotationOverrides) {
            local.annotationOverrides = {
                ...local.annotationOverrides,
                ...updates.annotationOverrides,
            };
        }
        localScansStore.set(scanId, local);
        return local;
    }

    return null;
}

export async function getAllScans(): Promise<ScanRecord[]> {
    seedLocalDemoScansIfEmpty();
    const db = await getMongoDb();

    if (db) {
        try {
            const results = await db
                .collection('scans')
                .find({})
                .sort({ createdAt: -1 })
                .toArray();
            if (results && results.length > 0) {
                return results.map((r: any) => ({
                    ...r,
                    _id: r._id.toString(),
                    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
                }));
            }
        } catch (err) {
            console.error('[MONGODB_GET_ALL_ERROR]', err);
        }
    }

    return Array.from(localScansStore.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function saveProgressLogRecord(
    logData: Omit<ProgressLogRecord, '_id' | 'createdAt'>
): Promise<ProgressLogRecord> {
    const db = await getMongoDb();
    const newId = `prog_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const createdAt = new Date().toISOString();

    const record: ProgressLogRecord = {
        _id: newId,
        createdAt,
        ...logData,
    };

    if (db) {
        try {
            await db.collection('progress_logs').insertOne({
                ...record,
                _id: newId as any,
                createdAt: new Date(createdAt),
            });
            return record;
        } catch (err) {
            console.error('[MONGODB_SAVE_PROG_ERROR]', err);
        }
    }

    localProgressLogsStore.set(newId, record);
    return record;
}

export async function getProgressLogsByUser(userId: string): Promise<ProgressLogRecord[]> {
    const db = await getMongoDb();

    if (db) {
        try {
            const results = await db
                .collection('progress_logs')
                .find({ userId })
                .sort({ dayNumber: 1 })
                .toArray();
            if (results && results.length > 0) {
                return results.map((r: any) => ({
                    ...r,
                    _id: r._id.toString(),
                    createdAt: new Date(r.createdAt).toISOString(),
                }));
            }
        } catch (err) {
            console.error('[MONGODB_GET_PROGS_ERROR]', err);
        }
    }

    return Array.from(localProgressLogsStore.values())
        .filter((l) => l.userId === userId || userId === 'demo-user-1')
        .sort((a, b) => a.dayNumber - b.dayNumber);
}
