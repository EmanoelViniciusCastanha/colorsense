export type SqlValue = string | number | null

export type SqlRow = Readonly<Record<string, SqlValue>>

export interface RunResult {
  readonly lastInsertRowId: number
  readonly changes: number
}

export interface SqlDatabase {
  execAsync(source: string): Promise<void>
  runAsync(source: string, params: SqlValue[]): Promise<RunResult>
  getFirstAsync(source: string, params: SqlValue[]): Promise<SqlRow | null>
  getAllAsync(source: string, params: SqlValue[]): Promise<SqlRow[]>
}
