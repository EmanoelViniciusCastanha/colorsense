import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'

export type ExportFormat = 'csv' | 'json'

const mimeTypes: Record<ExportFormat, string> = {
  csv: 'text/csv',
  json: 'application/json',
}

export const exportFileService = {
  async share(content: string, format: ExportFormat): Promise<void> {
    if (!(await Sharing.isAvailableAsync())) {
      throw new Error('o compartilhamento não está disponível neste aparelho.')
    }
    const stamp = new Date().toISOString().slice(0, 10)
    const file = new File(Paths.cache, `colorsense-avaliacoes-${stamp}.${format}`)
    if (file.exists) file.delete()
    file.create()
    await file.write(content)
    await Sharing.shareAsync(file.uri, {
      mimeType: mimeTypes[format],
      dialogTitle: 'Exportar avaliações do ColorSense',
    })
  },
}
