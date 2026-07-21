import { z } from 'zod'

import type { SqlDatabase } from '@/lib/database/sql-database'

export const migrations: readonly string[] = [
  `CREATE TABLE IF NOT EXISTS profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    tipo TEXT NOT NULL CHECK (tipo IN ('protan', 'deutan', 'tritan')),
    grau REAL NOT NULL CHECK (grau BETWEEN 0 AND 1),
    laudo_uri TEXT,
    laudo_nome TEXT,
    correcao_ativa INTEGER NOT NULL DEFAULT 0 CHECK (correcao_ativa IN (0, 1)),
    intensidade REAL NOT NULL DEFAULT 0.7 CHECK (intensidade BETWEEN 0 AND 1),
    atualizado_em TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS test_result (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    data TEXT NOT NULL,
    acertos INTEGER NOT NULL CHECK (acertos >= 0),
    total INTEGER NOT NULL CHECK (total > 0),
    resultado TEXT NOT NULL CHECK (resultado IN ('provavel_deficiencia', 'provavel_normal')),
    tipo_sugerido TEXT CHECK (tipo_sugerido IS NULL OR tipo_sugerido IN ('protan', 'deutan', 'tritan')),
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS eval_result (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    participante_apelido TEXT,
    tem_daltonismo INTEGER CHECK (tem_daltonismo IS NULL OR tem_daltonismo IN (0, 1)),
    respostas_sus TEXT NOT NULL,
    pontuacao_sus REAL NOT NULL CHECK (pontuacao_sus BETWEEN 0 AND 100),
    created_at TEXT NOT NULL
  );`,
]

const userVersionSchema = z.object({ user_version: z.number().int().nonnegative() })

export async function migrate(database: SqlDatabase): Promise<number> {
  const row = await database.getFirstAsync('PRAGMA user_version', [])
  const current = row ? userVersionSchema.parse(row).user_version : 0
  for (let version = current; version < migrations.length; version += 1) {
    const migration = migrations[version]
    if (migration === undefined) break
    await database.execAsync(`BEGIN;\n${migration}\nPRAGMA user_version = ${version + 1};\nCOMMIT;`)
  }
  return migrations.length
}
