export const defaultSeverity = 0.5

export const defaultIntensity = 0.7

export const acceptedReportMimeTypes = ['image/jpeg', 'image/png', 'application/pdf'] as const

export const reportExtensionByMimeType: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'application/pdf': 'pdf',
}

export const reportsFolderName = 'laudos'
