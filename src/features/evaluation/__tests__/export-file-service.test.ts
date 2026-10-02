import * as Sharing from 'expo-sharing'

import { exportFileService } from '@/features/evaluation/services/export-file-service'

let finishWrite: () => void = () => undefined

jest.mock('expo-file-system', () => ({
  Paths: { cache: 'cache' },
  File: class {
    uri = 'file:///cache/colorsense-avaliacoes.csv'
    exists = false
    create() {}
    delete() {}
    write() {
      return new Promise<void>((resolve) => {
        finishWrite = resolve
      })
    }
  },
}))

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(() => Promise.resolve(true)),
  shareAsync: jest.fn(() => Promise.resolve()),
}))

const flushPromises = () => new Promise<void>((resolve) => setImmediate(resolve))

describe('exportação das avaliações', () => {
  it('só abre o compartilhamento depois que o arquivo terminou de ser gravado', async () => {
    const sharing = exportFileService.share('id,pontuacao_sus\n1,85\n', 'csv')
    await flushPromises()
    expect(Sharing.shareAsync).not.toHaveBeenCalled()
    finishWrite()
    await sharing
    expect(Sharing.shareAsync).toHaveBeenCalledTimes(1)
  })
})
