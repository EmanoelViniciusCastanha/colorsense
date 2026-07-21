import initSqlJs, { type Database, type SqlValue as SqlJsValue } from 'sql.js'
import type { RunResult, SqlDatabase, SqlRow, SqlValue } from '@/lib/database/sql-database'
import { databaseClient } from '@/lib/database/database-client'

function toSqlValue(value: SqlJsValue): SqlValue {
  return value instanceof Uint8Array ? null : value
}

function toRow(record: Record<string, SqlJsValue>): SqlRow {
  const row: Record<string, SqlValue> = {}
  for (const [key, value] of Object.entries(record)) {
    row[key] = toSqlValue(value)
  }
  return row
}

class SqlJsDatabase implements SqlDatabase {
  constructor(private readonly db: Database) {}

  async execAsync(source: string): Promise<void> {
    this.db.exec(source)
  }

  async runAsync(source: string, params: SqlValue[]): Promise<RunResult> {
    this.db.run(source, params)
    const changes = this.db.getRowsModified()
    const statement = this.db.prepare('SELECT last_insert_rowid() AS id')
    statement.step()
    const id = statement.getAsObject().id
    statement.free()
    return { lastInsertRowId: typeof id === 'number' ? id : 0, changes }
  }

  async getAllAsync(source: string, params: SqlValue[]): Promise<SqlRow[]> {
    const statement = this.db.prepare(source)
    statement.bind(params)
    const rows: SqlRow[] = []
    while (statement.step()) {
      rows.push(toRow(statement.getAsObject()))
    }
    statement.free()
    return rows
  }

  async getFirstAsync(source: string, params: SqlValue[]): Promise<SqlRow | null> {
    const rows = await this.getAllAsync(source, params)
    return rows[0] ?? null
  }
}

export async function connectTestDatabase(): Promise<SqlDatabase> {
  const SQL = await initSqlJs()
  const database = new SqlJsDatabase(new SQL.Database())
  await databaseClient.connect(database)
  return database
}
