import { neon } from "@neondatabase/serverless";

type Row = Record<string, unknown>;
const connectionString = process.env.DATABASE_URL;
const client = connectionString ? neon(connectionString) : null;

export type DatabaseFailureReason = "not-configured" | "connection" | "query";

export class DatabaseFailure extends Error {
  constructor(readonly reason: DatabaseFailureReason) {
    super(`Database ${reason === "not-configured" ? "is not configured" : "request failed"}`);
    this.name = "DatabaseFailure";
  }
}

export function isDatabaseFailure(error: unknown): error is DatabaseFailure {
  return error instanceof DatabaseFailure;
}

export async function databaseResult<T>(work: Promise<T>): Promise<
  { data: T; error: null } | { data: null; error: DatabaseFailureReason }
> {
  try {
    return { data: await work, error: null };
  } catch (error) {
    if (!isDatabaseFailure(error)) throw error;
    return { data: null, error: error.reason };
  }
}

export async function query<T extends Row = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  if (!client) throw new DatabaseFailure("not-configured");
  try {
    return await client.query(text, params) as T[];
  } catch (error) {
    // Keep diagnostics useful without logging SQL parameters, rows, or credentials.
    const message = error instanceof Error ? error.message.toLowerCase() : "";
    const reason = /fetch|network|timeout|connect|socket|dns/.test(message) ? "connection" : "query";
    console.error(`Database ${reason} failed`);
    throw new DatabaseFailure(reason);
  }
}

export async function safeQuery<T extends Row = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  // Kept as a compatibility alias for existing callers. Integration failures
  // must reach the page boundary and must never be confused with an empty result.
  return query<T>(text, params);
}
