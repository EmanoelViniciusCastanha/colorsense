import { testResultRowSchema } from '@/features/screening/schemas/test-result-row-schema'
import type { NewTestResult, TestResult } from '@/features/screening/types/test-result'
import { databaseClient } from '@/lib/database/database-client'

const selectTestResults =
  'SELECT id, data, acertos, total, resultado, tipo_sugerido, created_at FROM test_result'

export const testResultService = {
  async create(result: NewTestResult, now: Date = new Date()): Promise<TestResult> {
    const createdAt = now.toISOString()
    const date = createdAt.slice(0, 10)
    const { lastInsertRowId } = await databaseClient
      .get()
      .runAsync(
        'INSERT INTO test_result (data, acertos, total, resultado, tipo_sugerido, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [date, result.correct, result.total, result.outcome, result.suggestedType, createdAt],
      )
    return { ...result, id: lastInsertRowId, date, createdAt }
  },

  async list(): Promise<TestResult[]> {
    const rows = await databaseClient
      .get()
      .getAllAsync(`${selectTestResults} ORDER BY created_at DESC, id DESC`, [])
    return rows.map((row) => testResultRowSchema.parse(row))
  },

  async latest(): Promise<TestResult | null> {
    const row = await databaseClient
      .get()
      .getFirstAsync(`${selectTestResults} ORDER BY created_at DESC, id DESC LIMIT 1`, [])
    return row ? testResultRowSchema.parse(row) : null
  },

  async deleteAll(): Promise<void> {
    await databaseClient.get().runAsync('DELETE FROM test_result', [])
  },
}
