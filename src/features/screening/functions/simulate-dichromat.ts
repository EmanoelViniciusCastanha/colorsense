import { dichromatMatrices } from '@/features/screening/constants/dichromat-matrices'
import type { DeficiencyType } from '@/shared/constants/deficiency-types'
import { linearToRgb, rgbToLinear } from '@/shared/functions/color-conversion'
import { multiplyMatVec } from '@/shared/functions/matrix'
import type { Rgb } from '@/shared/types/color'

export function simulateDichromat(rgb: Rgb, type: DeficiencyType): Rgb {
  return linearToRgb(multiplyMatVec(dichromatMatrices[type], rgbToLinear(rgb)))
}
