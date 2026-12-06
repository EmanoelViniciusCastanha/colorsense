import { requireOptionalNativeModule } from 'expo'

import type { ColorCorrectionNativeModule } from './ColorCorrection.types'

export const ColorCorrectionModule =
  requireOptionalNativeModule<ColorCorrectionNativeModule>('ColorCorrection')
