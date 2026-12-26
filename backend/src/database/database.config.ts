import * as fs from 'fs';
import * as path from 'path';
import type { ConfigService } from '@nestjs/config';

export type DatabaseMode = 'local' | 'cloud';

export interface MongoConnectionInfo {
  uri: string;
  dbName: string;
  mode: DatabaseMode;
  safeHost: string;
}

const DEFAULT_DB_NAME = 'todo_app_cnpm';
const DEFAULT_LOCAL_URI = 'mongodb://127.0.0.1:27017/todo_app_cnpm';
const CLOUD_ENV_FILE = 'atlas-credentials.env';
const LOCAL_ENV_FILE = '.env';

// Snapshot before ConfigModule loads .env so we can detect missing Atlas credentials cleanly.
const hasExternalMongoUri = Boolean(process.env.MONGODB_URI?.trim());

function normalizeMode(raw?: string | null): DatabaseMode | null {
  const value = raw?.trim().toLowerCase();
  if (value === 'cloud' || value === 'atlas') {
    return 'cloud';
  }
  if (value === 'local') {
    return 'local';
  }
  return null;
}

export function resolveDatabaseMode(): DatabaseMode {
  const fromProcess = normalizeMode(process.env.DB_MODE);
  if (fromProcess) {
    return fromProcess;
  }

  const envPath = path.resolve(process.cwd(), LOCAL_ENV_FILE);
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    const match = content.match(
      /^\s*DB_MODE\s*=\s*["']?([^"'\r\n#]+)["']?/m,
    );
    const fromFile = normalizeMode(match?.[1]);
    if (fromFile) {
      return fromFile;
    }
  }

  return 'local';
}

export function resolveEnvFilePaths(): string[] {
  const mode = resolveDatabaseMode();
  if (mode === 'cloud') {
    // Load Atlas credentials first so its MONGODB_URI overrides .env,
    // while PORT, CORS_ORIGIN, and MONGODB_DB_NAME fall back to .env.
    return [CLOUD_ENV_FILE, LOCAL_ENV_FILE];
  }
  return [LOCAL_ENV_FILE];
}

function extractSafeHost(uri: string): string {
  const match = uri.match(/mongodb(?:\+srv)?:\/\/(?:[^@]+@)?([^/?]+)/i);
  return match?.[1] || 'unknown-host';
}

function isLocalhostUri(uri: string): boolean {
  const host = extractSafeHost(uri).toLowerCase();
  return (
    host.startsWith('127.0.0.1') ||
    host.startsWith('localhost') ||
    host.startsWith('[::1]')
  );
}

export function resolveMongoConnection(
  configService: ConfigService,
): MongoConnectionInfo {
  const mode = resolveDatabaseMode();
  const dbName =
    configService.get<string>('MONGODB_DB_NAME')?.trim() || DEFAULT_DB_NAME;
  const configuredUri = configService.get<string>('MONGODB_URI')?.trim();

  if (mode === 'cloud') {
    const cloudEnvPath = path.resolve(process.cwd(), CLOUD_ENV_FILE);
    const hasCloudEnvFile = fs.existsSync(cloudEnvPath);

    if (!configuredUri || (!hasCloudEnvFile && !hasExternalMongoUri)) {
      throw new Error(
        `Chế độ DB_MODE=cloud yêu cầu cấu hình MONGODB_URI trong ${CLOUD_ENV_FILE} hoặc biến môi trường hệ thống.`,
      );
    }

    if (isLocalhostUri(configuredUri)) {
      throw new Error(
        `Chế độ DB_MODE=cloud nhưng MONGODB_URI đang trỏ tới localhost. Hãy kiểm tra lại ${CLOUD_ENV_FILE}.`,
      );
    }

    return {
      uri: configuredUri,
      dbName,
      mode,
      safeHost: extractSafeHost(configuredUri),
    };
  }

  const uri = configuredUri || DEFAULT_LOCAL_URI;
  return {
    uri,
    dbName,
    mode,
    safeHost: extractSafeHost(uri),
  };
}
