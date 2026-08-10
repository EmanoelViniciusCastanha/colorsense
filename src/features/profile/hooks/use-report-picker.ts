import * as DocumentPicker from 'expo-document-picker'
import * as ImagePicker from 'expo-image-picker'
import { useCallback, useState } from 'react'

import { acceptedReportMimeTypes } from '@/features/profile/constants/profile-defaults'
import { reportFileService } from '@/features/profile/services/report-file-service'
import type { NewReportFile } from '@/features/profile/types/profile'

export function useReportPicker() {
  const [error, setError] = useState<string | null>(null)

  const fromCamera = useCallback(async (): Promise<NewReportFile | null> => {
    setError(null)
    const permission = await ImagePicker.requestCameraPermissionsAsync()
    if (!permission.granted) {
      setError('permissão da câmera negada. Libere o acesso nas configurações do aparelho.')
      return null
    }
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.85 })
    const asset = result.canceled ? null : result.assets[0]
    if (!asset) return null
    const date = new Date().toISOString().slice(0, 10)
    return { kind: 'new', uri: asset.uri, name: `foto-do-laudo-${date}.jpg`, extension: 'jpg' }
  }, [])

  const fromFiles = useCallback(async (): Promise<NewReportFile | null> => {
    setError(null)
    const result = await DocumentPicker.getDocumentAsync({
      type: [...acceptedReportMimeTypes],
      copyToCacheDirectory: true,
      multiple: false,
    })
    const asset = result.canceled ? null : result.assets[0]
    if (!asset) return null
    const extension = reportFileService.resolveExtension(asset.name, asset.mimeType ?? null)
    if (!extension) {
      setError('arquivo não suportado. Use imagem JPG, PNG ou PDF.')
      return null
    }
    return { kind: 'new', uri: asset.uri, name: asset.name, extension }
  }, [])

  return { fromCamera, fromFiles, error }
}
