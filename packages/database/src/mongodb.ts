import { MongoClient, Db } from 'mongodb';

// Ensure DNS resolvers work in all environments (including Windows SRV lookups)
if (typeof process !== 'undefined' && process.versions && process.versions.node) {
    try {
        const dns = require('dns');
        if (dns && typeof dns.setServers === 'function') {
            // Include public fallback DNS so SRV queries resolve reliably
            dns.setServers(['8.8.8.8', '1.1.1.1']);
        }
    } catch (_) {
        // Ignore if restricted
    }
}

let client: MongoClient | null = null;
let clientPromise: Promise<MongoClient> | null = null;

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'shynne';

export function isMongoConfigured(): boolean {
    return Boolean(process.env.MONGODB_URI);
}

export async function getMongoClient(): Promise<MongoClient | null> {
    if (!uri) return null;

    if (!clientPromise) {
        client = new MongoClient(uri, {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        clientPromise = client.connect().catch((err) => {
            console.warn('[MongoDB] Failed to connect to Atlas cluster:', err.message);
            clientPromise = null;
            return null as any;
        });
    }

    return clientPromise;
}

export async function getMongoDb(): Promise<Db | null> {
    const mongoClient = await getMongoClient();
    if (!mongoClient) return null;
    return mongoClient.db(dbName);
}

