export interface DaltonizerState {
  readonly enabled: boolean | null
  readonly mode: number | null
  readonly level: number | null
  readonly levelFromSystem: boolean
}

export type ShizukuStatus =
  'not_installed' | 'not_running' | 'outdated' | 'needs_permission' | 'ready'

export type ShizukuGrantResult = 'granted' | 'denied' | 'failed' | ShizukuStatus

export interface ColorCorrectionNativeModule {
  canWriteSecureSettings(): boolean
  isLevelSupported(): boolean
  getState(): DaltonizerState
  setEnabled(enabled: boolean): boolean
  setMode(mode: number): boolean
  setLevel(level: number): boolean
  syncStatusNotification(): void
  openColorCorrectionSettings(): void
  getShizukuStatus(): ShizukuStatus
  openShizuku(): void
  grantWithShizuku(): Promise<ShizukuGrantResult>
}
