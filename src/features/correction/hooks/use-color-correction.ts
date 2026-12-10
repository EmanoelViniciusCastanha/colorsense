import type { ShizukuGrantResult } from '@modules/color-correction'
import { useCallback, useState } from 'react'

import { colorCorrectionService } from '@/features/correction/services/color-correction-service'
import { useRefreshOnResume } from '@/hooks/use-refresh-on-resume'
import type { DeficiencyType } from '@/shared/constants/deficiency-types'

export function useColorCorrection() {
  const [status, setStatus] = useState(colorCorrectionService.status)
  const [granting, setGranting] = useState(false)
  const [grantResult, setGrantResult] = useState<ShizukuGrantResult | null>(null)

  const refresh = useCallback(() => {
    colorCorrectionService.syncNotification()
    setStatus(colorCorrectionService.status())
  }, [])
  useRefreshOnResume(refresh)

  const setEnabled = useCallback(
    async (enabled: boolean) => {
      const mode = status.mode ?? 'deutan'
      const written = enabled
        ? await colorCorrectionService.activate(mode)
        : await colorCorrectionService.setEnabled(false)
      if (written) setStatus(colorCorrectionService.status())
    },
    [status.mode],
  )

  const setMode = useCallback((mode: DeficiencyType) => {
    if (colorCorrectionService.setMode(mode)) setStatus(colorCorrectionService.status())
  }, [])

  const setLevel = useCallback((level: number) => {
    if (colorCorrectionService.setLevel(level)) setStatus(colorCorrectionService.status())
  }, [])

  const grantWithShizuku = useCallback(async () => {
    setGranting(true)
    try {
      setGrantResult(await colorCorrectionService.grantWithShizuku())
    } catch {
      setGrantResult('failed')
    } finally {
      setGranting(false)
      refresh()
    }
  }, [refresh])

  return {
    ...status,
    granting,
    grantResult,
    setEnabled,
    setMode,
    setLevel,
    grantWithShizuku,
    openShizuku: colorCorrectionService.openShizuku,
    openSystemSettings: colorCorrectionService.openSystemSettings,
  }
}
