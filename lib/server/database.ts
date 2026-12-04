import "server-only";
import { createPool } from "mysql2/promise";
import type {
  Pool as MysqlPool,
  PoolConnection,
  ResultSetHeader,
  RowDataPacket,
} from "mysql2/promise";
import { getDefaultSiteContent } from "@/lib/site-content";

type DatabaseGlobals = typeof globalThis & {
  ccusDatabasePool?: DatabasePool;
  ccusDatabaseReady?: Promise<void>;
  ccusAnalyticsPrunedAt?: number;
  ccusAnalyticsPruning?: Promise<void>;
};

type SqlParameter = string | number | boolean | Date | Buffer | null;
type QueryResult<Row> = { rows: Row[]; rowCount: number };

class DatabasePool {
  constructor(private readonly pool: MysqlPool) {}

  async transaction<T>(callback: (connection: PoolConnection) => Promise<T>) {
    const connection = await this.pool.getConnection();
    try {
      await connection.beginTransaction();
      const result = await callback(connection);
      await connection.commit();
      return result;
    } catch (error) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("MySQL transaction rollback failed.", rollbackError);
      }
      throw error;
    } finally {
      connection.release();
    }
  }

  async query<Row = Record<string, unknown>>(
    sql: string,
    parameters: readonly SqlParameter[] = [],
  ): Promise<QueryResult<Row>> {
    const [result] = parameters.length
      ? await this.pool.execute<RowDataPacket[] | ResultSetHeader>(sql, [...parameters])
      : await this.pool.query<RowDataPacket[] | ResultSetHeader>(sql);

    if (Array.isArray(result)) {
      return { rows: result as Row[], rowCount: result.length };
    }
    return { rows: [], rowCount: result.affectedRows };
  }

  on(event: "connection", listener: (connection: PoolConnection) => void) {
    this.pool.on(event, listener);
  }
}

const globals = globalThis as DatabaseGlobals;

export function getDatabasePool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required for shared content and analytics.");
  }
  if (!globals.ccusDatabasePool) {
    const url = new URL(connectionString);
    if (url.protocol !== "mysql:" && url.protocol !== "mariadb:") {
      throw new Error("DATABASE_URL must use the mysql:// or mariadb:// scheme.");
    }

    const database = decodeURIComponent(url.pathname.slice(1));
    const sslMode = (url.searchParams.get("ssl-mode") ?? url.searchParams.get("ssl") ?? "")
      .toLowerCase();
    const useSsl = sslMode
      ? !["0", "false", "disabled"].includes(sslMode)
      : process.env.NODE_ENV === "production";

    globals.ccusDatabasePool = new DatabasePool(createPool({
      host: url.hostname,
      port: url.port ? Number(url.port) : 3306,
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database,
      waitForConnections: true,
      connectionLimit: 3,
      maxIdle: 3,
      idleTimeout: 20_000,
      connectTimeout: 10_000,
      timezone: "Z",
      ssl: useSsl ? { rejectUnauthorized: true } : undefined,
    }));
    globals.ccusDatabasePool.on("connection", (connection) => {
      connection.on("error", (error) => {
        console.error("MySQL connection failed.", error);
      });
    });
  }
  return globals.ccusDatabasePool;
}

export function parseDatabaseJson(value: unknown): unknown {
  return typeof value === "string" ? JSON.parse(value) as unknown : value;
}

export async function ensureDatabase() {
  if (!globals.ccusDatabaseReady) {
    globals.ccusDatabaseReady = initializeDatabase().catch((error: unknown) => {
      globals.ccusDatabaseReady = undefined;
      throw error;
    });
  }
  await globals.ccusDatabaseReady;
}

export async function pruneExpiredAnalytics() {
  if (globals.ccusAnalyticsPrunedAt
    && Date.now() - globals.ccusAnalyticsPrunedAt < 60 * 60 * 1000) return;
  if (!globals.ccusAnalyticsPruning) {
    globals.ccusAnalyticsPruning = getDatabasePool()
      .query("DELETE FROM analytics_events WHERE created_at < UTC_TIMESTAMP(3) - INTERVAL 90 DAY")
      .then(() => {
        globals.ccusAnalyticsPrunedAt = Date.now();
      })
      .finally(() => {
        globals.ccusAnalyticsPruning = undefined;
      });
  }
  await globals.ccusAnalyticsPruning;
}

async function initializeDatabase() {
  const pool = getDatabasePool();
  const statements = [
    `CREATE TABLE IF NOT EXISTS site_content (
      id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
      content JSON NOT NULL,
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS analytics_events (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      event_type VARCHAR(32) NOT NULL,
      visitor_id VARCHAR(80) NOT NULL,
      session_id VARCHAR(80) NOT NULL,
      path VARCHAR(240),
      payload JSON NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      KEY analytics_events_created_type_idx (created_at, event_type),
      KEY analytics_events_visitor_type_idx (visitor_id, event_type, created_at)
    ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
      username VARCHAR(128) NOT NULL,
      created_at DATETIME(3) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      last_seen_at DATETIME(3) NOT NULL,
      KEY admin_sessions_expiry_idx (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS admin_login_attempts (
      subject_key CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
      window_started_at DATETIME(3) NOT NULL,
      attempts INT UNSIGNED NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS admin_credentials (
      username VARCHAR(128) NOT NULL PRIMARY KEY,
      password_hash VARCHAR(180) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      updated_at DATETIME(3) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS resource_files (
      slug VARCHAR(120) NOT NULL PRIMARY KEY,
      original_name VARCHAR(180) NOT NULL,
      media_type VARCHAR(100) NOT NULL,
      file_data LONGBLOB NOT NULL,
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS quiz_evaluation_attempts (
      token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
      questions JSON NOT NULL,
      result JSON DEFAULT NULL,
      created_at DATETIME(3) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      completed_at DATETIME(3) DEFAULT NULL,
      KEY quiz_evaluation_attempts_expiry_idx (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS ccs_certificate_sequences (
      certificate_year SMALLINT UNSIGNED NOT NULL PRIMARY KEY,
      last_number INT UNSIGNED NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS ccs_certificates (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
      certificate_number VARCHAR(80) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
      recipient_name VARCHAR(120) NOT NULL,
      score TINYINT UNSIGNED NOT NULL,
      issued_at DATETIME(3) NOT NULL,
      attempt_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
      KEY ccs_certificates_issued_idx (issued_at)
    ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS ccs_certificate_templates (
      id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
      original_name VARCHAR(180) NOT NULL,
      file_data LONGBLOB NOT NULL,
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ];

  for (const statement of statements) {
    await pool.query(statement);
  }

  await pool.query(
    `INSERT INTO site_content (id, content, updated_at)
     VALUES (1, ?, UTC_TIMESTAMP(3))
     ON DUPLICATE KEY UPDATE id = site_content.id`,
    [JSON.stringify(getDefaultSiteContent())],
  );
}
