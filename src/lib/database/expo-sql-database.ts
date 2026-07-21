import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite'

import type { RunResult, SqlDatabase, SqlRow, SqlValue } from '@/lib/database/sql-database'
import { appInfo } from '@/shared/constants/app-info'

class ExpoSqlDatabase implements SqlDatabase {
  constructor(private readonly database: SQLiteDatabase) {}

  execAsync(source: string): Promise<void> {
    return this.database.execAsync(source)
  }

  async runAsync(source: string, params: SqlValue[]): Promise<RunResult> {
    const result = await this.database.runAsync(source, params)
    return { lastInsertRowId: result.lastInsertRowId, changes: result.changes }
  }

  getFirstAsync(source: string, params: SqlValue[]): Promise<SqlRow | null> {
    return this.database.getFirstAsync<SqlRow>(source, params)
  }

  getAllAsync(source: string, params: SqlValue[]): Promise<SqlRow[]> {
    return this.database.getAllAsync<SqlRow>(source, params)
  }
}

export async function openExpoDatabase(): Promise<SqlDatabase> {
  const database = await openDatabaseAsync(appInfo.databaseName)
  await database.execAsync('PRAGMA journal_mode = WAL;')
  return new ExpoSqlDatabase(database)
}
