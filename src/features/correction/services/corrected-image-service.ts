import { ImageFormat, Skia, type SkImage } from '@shopify/react-native-skia'
import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'

import { exportJpegQuality, exportMaxSide } from '@/features/correction/constants/export-config'
import { fitWithin } from '@/features/correction/functions/export-size'
import type { SkiaColorMatrix } from '@/features/correction/types/correction-profile'

export const correctedImageService = {
  render(image: SkImage, matrix: SkiaColorMatrix): Uint8Array {
    const source = { width: image.width(), height: image.height() }
    const target = fitWithin(source, exportMaxSide)
    const surface = Skia.Surface.MakeOffscreen(target.width, target.height)
    if (!surface) throw new Error('Não foi possível preparar a imagem corrigida.')
    const paint = Skia.Paint()
    paint.setColorFilter(
      Skia.ColorFilter.MakeCompose(
        Skia.ColorFilter.MakeLinearToSRGBGamma(),
        Skia.ColorFilter.MakeCompose(
          Skia.ColorFilter.MakeMatrix([...matrix]),
          Skia.ColorFilter.MakeSRGBToLinearGamma(),
        ),
      ),
    )
    surface
      .getCanvas()
      .drawImageRect(
        image,
        Skia.XYWHRect(0, 0, source.width, source.height),
        Skia.XYWHRect(0, 0, target.width, target.height),
        paint,
      )
    surface.flush()
    const snapshot = surface.makeImageSnapshot()
    return (snapshot.makeNonTextureImage() ?? snapshot).encodeToBytes(
      ImageFormat.JPEG,
      exportJpegQuality,
    )
  },

  async share(image: SkImage, matrix: SkiaColorMatrix): Promise<void> {
    if (!(await Sharing.isAvailableAsync())) {
      throw new Error('o compartilhamento não está disponível neste aparelho.')
    }
    const file = new File(Paths.cache, `colorsense-corrigida-${Date.now()}.jpg`)
    file.create()
    await file.write(correctedImageService.render(image, matrix))
    await Sharing.shareAsync(file.uri, {
      mimeType: 'image/jpeg',
      dialogTitle: 'Compartilhar imagem corrigida',
    })
  },
}
