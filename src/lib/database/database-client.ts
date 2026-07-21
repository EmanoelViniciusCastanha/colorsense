import { migrate } from '@/lib/database/migrations'
import type { SqlDatabase } from '@/lib/database/sql-database'

let connection: SqlDatabase | null = null

export const databaseClient = {
  async connect(database: SqlDatabase): Promise<void> {
    await migrate(database)
    connection = database
  },
  get(): SqlDatabase {
    if (!connection) throw new Error('Banco de dados não inicializado.')
    return connection
  },
  disconnect() {
    connection = null
  },
}
