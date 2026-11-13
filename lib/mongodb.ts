// lib/mongodb.ts
// MongoDB client connection utility for Next.js with connection caching across HMR

import { MongoClient, Db } from 'mongodb';

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/around-ethiopia';
const dbName = process.env.MONGODB_DB_NAME || 'around-ethiopia';

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

let clientPromise: Promise<MongoClient> | null = null;

export function getMongoClientPromise(): Promise<MongoClient> {
  if (clientPromise) return clientPromise;

  if (process.env.NODE_ENV === 'development') {
    if (!global._mongoClientPromise) {
      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 2500,
        connectTimeoutMS: 3000,
      });
      global._mongoClientPromise = client.connect();
    }
    clientPromise = global._mongoClientPromise;
  } else {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    clientPromise = client.connect();
  }

  return clientPromise;
}

export async function getDatabase(): Promise<{ db: Db; isConnected: boolean }> {
  try {
    const client = await getMongoClientPromise();
    const db = client.db(dbName);
    return { db, isConnected: true };
  } catch (error) {
    console.warn('[MongoDB] Unable to connect to database at', uri, error instanceof Error ? error.message : error);
    throw error;
  }
}

export async function checkDatabaseHealth(): Promise<{
  connected: boolean;
  uri: string;
  dbName: string;
  error?: string;
}> {
  try {
    const client = await getMongoClientPromise();
    await client.db(dbName).command({ ping: 1 });
    return { connected: true, uri: uri.replace(/:([^:@]{1,})@/, ':****@'), dbName };
  } catch (err) {
    return {
      connected: false,
      uri: uri.replace(/:([^:@]{1,})@/, ':****@'),
      dbName,
      error: err instanceof Error ? err.message : 'Unknown connection error',
    };
  }
}
