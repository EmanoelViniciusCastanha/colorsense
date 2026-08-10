import { Directory, File, Paths } from 'expo-file-system'

import {
  reportExtensionByMimeType,
  reportsFolderName,
} from '@/features/profile/constants/profile-defaults'
import type { MedicalReport, NewReportFile } from '@/features/profile/types/profile'

const extensionPattern = /\.(jpe?g|png|pdf)$/i

const getReportsDirectory = (): Directory => {
  const directory = new Directory(Paths.document, reportsFolderName)
  if (!directory.exists) directory.create({ intermediates: true, idempotent: true })
  return directory
}

export const reportFileService = {
  resolveExtension(name: string, mimeType: string | null): string | null {
    const fromMimeType = mimeType ? reportExtensionByMimeType[mimeType.toLowerCase()] : undefined
    if (fromMimeType) return fromMimeType
    const extension = extensionPattern.exec(name)?.[1]?.toLowerCase()
    if (!extension) return null
    return extension === 'jpeg' ? 'jpg' : extension
  },

  async store(file: NewReportFile): Promise<MedicalReport> {
    const target = new File(getReportsDirectory(), `laudo-${Date.now()}.${file.extension}`)
    await new File(file.uri).copy(target)
    const name = file.name.toLowerCase().endsWith(`.${file.extension}`)
      ? file.name
      : `${file.name}.${file.extension}`
    return { uri: target.uri, name }
  },

  remove(report: MedicalReport) {
    const file = new File(report.uri)
    if (file.exists) file.delete()
  },

  async open(report: MedicalReport): Promise<void> {
    await new File(report.uri).preview({ title: report.name })
  },

  removeAll() {
    const directory = new Directory(Paths.document, reportsFolderName)
    if (directory.exists) directory.delete()
  },
}
