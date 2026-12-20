import { Pool, type QueryResult, type QueryResultRow } from 'pg';

let pool: Pool | null = null;
let isConnected = false;
let usersTableReady = false;

const CREATE_USERS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'Mahasiswa',
    jenjang VARCHAR(100) NOT NULL DEFAULT 'Mahasiswa',
    job_category VARCHAR(150),
    birth_date DATE,
    age INT,
    parental_consent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  )
`;

const ALTER_USERS_JOB_CATEGORY_SQL = `
  ALTER TABLE users ADD COLUMN IF NOT EXISTS job_category VARCHAR(150)
`;

export function getDbConnectionString(): string | null {
  const candidates = [
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.NEON_DATABASE_URL,
  ];

  for (const raw of candidates) {
    const connectionString = raw?.trim();
    if (
      connectionString &&
      connectionString !== 'undefined' &&
      connectionString.startsWith('postgres') &&
      !connectionString.includes('username:password') &&
      !connectionString.includes('yourpassword') &&
      !connectionString.includes('xxxxxx')
    ) {
      return connectionString;
    }
  }
  return null;
}

function shouldUseSsl(connectionString: string): boolean {
  const lower = connectionString.toLowerCase();
  if (lower.includes('sslmode=disable')) {
    return false;
  }
  if (
    lower.includes('sslmode=require') ||
    lower.includes('neon.tech') ||
    lower.includes('supabase.co') ||
    lower.includes('supabase.com') ||
    lower.includes('vercel-storage.com')
  ) {
    return true;
  }
  const isLocal = lower.includes('@localhost') || lower.includes('@127.0.0.1');
  return !isLocal;
}

export function getDbPool(): Pool | null {
  const connectionString = getDbConnectionString();
  if (!connectionString) {
    return null;
  }

  if (!pool) {
    try {
      const useSsl = shouldUseSsl(connectionString);
      pool = new Pool({
        connectionString,
        ssl: useSsl ? { rejectUnauthorized: false } : undefined,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: useSsl ? 10000 : 3000,
      });

      pool.on('error', (err) => {
        console.warn('[PostgreSQL Pool Error]:', err.message);
        isConnected = false;
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[PostgreSQL Init Warning]:', msg);
      return null;
    }
  }

  return pool;
}

export async function ensureUsersTable(): Promise<boolean> {
  if (usersTableReady) return true;
  const dbPool = getDbPool();
  if (!dbPool) return false;

  try {
    await dbPool.query(CREATE_USERS_TABLE_SQL);
    await dbPool.query(ALTER_USERS_JOB_CATEGORY_SQL);
    usersTableReady = true;
    isConnected = true;
    return true;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('[PostgreSQL Schema Init Warning]:', msg);
    return false;
  }
}

export async function query<T extends QueryResultRow = any>(
  text: string,
  params?: any[]
): Promise<QueryResult<T> | null> {
  const dbPool = getDbPool();
  if (!dbPool) return null;

  try {
    const res = await dbPool.query<T>(text, params);
    isConnected = true;
    return res;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('[PostgreSQL Query Fallback]:', msg);
    isConnected = false;
    return null;
  }
}

export function isDbConnected(): boolean {
  return isConnected;
}

export function setDbPool(newPool: Pool | null): void {
  pool = newPool;
  usersTableReady = false;
}
