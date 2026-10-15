import type { SkImage } from '@shopify/react-native-skia'
import * as ImagePicker from 'expo-image-picker'
import * as Speech from 'expo-speech'
import { useState } from 'react'
import { AccessibilityInfo } from 'react-native'

import { exploreGridSize } from '@/features/identification/constants/sampling-config'
import { nameColor } from '@/features/identification/functions/name-color'
import {
  cellToImagePoint,
  describeCell,
  imageToViewPoint,
  moveCell,
  sampleSizeFor,
  viewToImagePoint,
} from '@/features/identification/functions/sampling'
import { imageSamplerService } from '@/features/identification/services/image-sampler-service'
import type {
  ColorIdentification,
  Direction,
  GridCell,
} from '@/features/identification/types/color-identification'
import { usePreferencesStore } from '@/features/preferences/stores/use-preferences-store'
import type { Point, Size } from '@/shared/types/geometry'

export type ImageSource = 'camera' | 'gallery'

const centerCell: GridCell = {
  column: Math.floor(exploreGridSize / 2),
  row: Math.floor(exploreGridSize / 2),
}

const pickerOptions: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  quality: 0.9,
  exif: false,
}

export function frameSizeFor(frameWidth: number, image: SkImage | null): Size | null {
  if (!image || frameWidth <= 0) return null
  const naturalHeight = (frameWidth * image.height()) / image.width()
  return {
    width: frameWidth,
    height: Math.min(frameWidth * 1.25, Math.max(frameWidth * 0.6, naturalHeight)),
  }
}

export function useColorSampler(frameWidth: number) {
  const speakOnIdentify = usePreferencesStore((state) => state.speakOnIdentify)
  const setLastColor = usePreferencesStore((state) => state.setLastColor)
  const [image, setImage] = useState<SkImage | null>(null)
  const [marker, setMarker] = useState<Point | null>(null)
  const [color, setColor] = useState<ColorIdentification | null>(null)
  const [cell, setCell] = useState<GridCell>(centerCell)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const frameSize = frameSizeFor(frameWidth, image)
  const imageSize: Size | null = image ? { width: image.width(), height: image.height() } : null

  const identifyAt = (imagePoint: Point, context?: string) => {
    if (!image || !imageSize || !frameSize) return
    const rgb = imageSamplerService.sampleAverage(
      image,
      imagePoint,
      sampleSizeFor(frameSize, imageSize),
    )
    if (!rgb) {
      setError('não foi possível ler a cor neste ponto.')
      return
    }
    const result = nameColor(rgb)
    setError(null)
    setColor(result)
    setMarker(imageToViewPoint(imagePoint, frameSize, imageSize))
    setLastColor({ name: result.name, hex: result.hex })
    if (speakOnIdentify) {
      Speech.stop()
      Speech.speak(result.name, { language: 'pt-BR' })
      return
    }
    AccessibilityInfo.announceForAccessibility(
      `${context ? `${context}. ` : ''}${result.name}. ${result.description}.`,
    )
  }

  const pickImage = async (source: ImageSource) => {
    setError(null)
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!permission.granted) {
      setError(
        source === 'camera'
          ? 'permissão da câmera negada. Libere o acesso nas configurações do aparelho.'
          : 'permissão da galeria negada. Libere o acesso nas configurações do aparelho.',
      )
      return
    }
    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(pickerOptions)
        : await ImagePicker.launchImageLibraryAsync(pickerOptions)
    const asset = result.canceled ? null : result.assets[0]
    if (!asset) return
    setLoading(true)
    try {
      setImage(await imageSamplerService.load(asset.uri))
      setColor(null)
      setMarker(null)
      setCell(centerCell)
      AccessibilityInfo.announceForAccessibility(
        'Foto carregada. Toque em um ponto ou use o modo explorar por pontos.',
      )
    } catch {
      setError('não foi possível abrir esta imagem. Tente outra foto.')
    } finally {
      setLoading(false)
    }
  }

  const identifyAtView = (point: Point) => {
    if (!imageSize || !frameSize) return
    const imagePoint = viewToImagePoint(point, frameSize, imageSize)
    if (imagePoint) identifyAt(imagePoint)
  }

  const identifyCell = (target: GridCell) => {
    if (!imageSize) return
    identifyAt(cellToImagePoint(target, imageSize), describeCell(target))
  }

  const move = (direction: Direction) => {
    const next = moveCell(cell, direction)
    setCell(next)
    identifyCell(next)
  }

  return {
    image,
    frameSize,
    marker,
    color,
    error,
    loading,
    pickImage,
    identifyAtView,
    exploreCurrentCell: () => identifyCell(cell),
    move,
  }
}
