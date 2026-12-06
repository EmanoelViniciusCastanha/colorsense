export interface DaltonizerState {
  readonly enabled: boolean
  readonly mode: number
  readonly level: number
}

export interface ColorCorrectionNativeModule {
  canWriteSecureSettings(): boolean
  isLevelSupported(): boolean
  getState(): DaltonizerState
  setEnabled(enabled: boolean): boolean
  setMode(mode: number): boolean
  setLevel(level: number): boolean
  syncStatusNotification(): void
  openColorCorrectionSettings(): void
}
