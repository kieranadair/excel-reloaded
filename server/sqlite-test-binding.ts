import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import type { D1PreparedStatement, D1Result } from '@cloudflare/workers-types';

export function sqliteTestBinding() {
  const sqlite = new DatabaseSync(':memory:');
  const migrations = new URL('../migrations/', import.meta.url);
  for (const file of readdirSync(migrations).filter(file => file.endsWith('.sql')).sort()) sqlite.exec(readFileSync(new URL(file, migrations), 'utf8'));
  function prepare(sql: string, values: SQLInputValue[] = []): D1PreparedStatement {
    async function all<T>(): Promise<D1Result<T>> {
      const results = sqlite.prepare(sql).all(...values) as T[];
      const changes = Number(sqlite.prepare('SELECT changes() AS n').get()!.n);
      return { success: true, results, meta: { changes, changed_db: changes > 0, duration: 0, last_row_id: 0, rows_read: results.length, rows_written: changes, size_after: 0 } };
    }
    return {
      bind: (...args: unknown[]) => prepare(sql, args as SQLInputValue[]), all, run: all,
      first: async <T>(column?: string) => {
        const row = sqlite.prepare(sql).get(...values);
        return (column ? row?.[column] : row) as T ?? null;
      },
    } as D1PreparedStatement;
  }
  return {
    sqlite, prepare,
    async batch<T>(statements: D1PreparedStatement[]) {
      sqlite.exec('BEGIN');
      try {
        const results: D1Result<T>[] = [];
        for (const statement of statements) results.push(await statement.all<T>());
        sqlite.exec('COMMIT');
        return results;
      } catch (error) { sqlite.exec('ROLLBACK'); throw error; }
    },
  };
}
