import { AlphaType, ColorType, Skia, type SkImage } from '@shopify/react-native-skia'

import { sampleArea } from '@/features/identification/functions/sampling'
import { averageRgba } from '@/shared/functions/color-conversion'
import type { Rgb } from '@/shared/types/color'
import type { Point } from '@/shared/types/geometry'

export const imageSamplerService = {
  async load(uri: string): Promise<SkImage> {
    const data = await Skia.Data.fromURI(uri)
    const image = Skia.Image.MakeImageFromEncoded(data)
    if (!image) throw new Error('Não foi possível abrir a imagem.')
    return image
  },

  sampleAverage(image: SkImage, center: Point, size: number): Rgb | null {
    const area = sampleArea(center, { width: image.width(), height: image.height() }, size)
    const pixels = image.readPixels(area.x, area.y, {
      width: area.width,
      height: area.height,
      colorType: ColorType.RGBA_8888,
      alphaType: AlphaType.Unpremul,
    })
    if (!pixels || pixels instanceof Float32Array) return null
    return averageRgba(pixels)
  },
}
