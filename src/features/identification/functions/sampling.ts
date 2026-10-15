import {
  exploreGridSize,
  minSampleSize,
  sampleViewSize,
} from '@/features/identification/constants/sampling-config'
import type { Direction, GridCell } from '@/features/identification/types/color-identification'
import type { Point, Rect, Size } from '@/shared/types/geometry'

export function containRect(container: Size, content: Size): Rect {
  if (content.width <= 0 || content.height <= 0) return { x: 0, y: 0, width: 0, height: 0 }
  const scale = Math.min(container.width / content.width, container.height / content.height)
  const width = content.width * scale
  const height = content.height * scale
  return { x: (container.width - width) / 2, y: (container.height - height) / 2, width, height }
}

export function viewToImagePoint(point: Point, view: Size, image: Size): Point | null {
  const rect = containRect(view, image)
  if (rect.width === 0) return null
  const relativeX = point.x - rect.x
  const relativeY = point.y - rect.y
  if (relativeX < 0 || relativeY < 0 || relativeX > rect.width || relativeY > rect.height) {
    return null
  }
  return {
    x: Math.min(image.width - 1, Math.floor((relativeX / rect.width) * image.width)),
    y: Math.min(image.height - 1, Math.floor((relativeY / rect.height) * image.height)),
  }
}

export function imageToViewPoint(point: Point, view: Size, image: Size): Point {
  const rect = containRect(view, image)
  return {
    x: rect.x + ((point.x + 0.5) / image.width) * rect.width,
    y: rect.y + ((point.y + 0.5) / image.height) * rect.height,
  }
}

export function sampleSizeFor(view: Size, image: Size): number {
  const rect = containRect(view, image)
  if (rect.width === 0) return minSampleSize
  const pixels = Math.round((sampleViewSize * image.width) / rect.width)
  return Math.max(minSampleSize, pixels % 2 === 0 ? pixels + 1 : pixels)
}

export function sampleArea(center: Point, image: Size, size: number = minSampleSize): Rect {
  const width = Math.min(size, image.width)
  const height = Math.min(size, image.height)
  const half = Math.floor(size / 2)
  return {
    x: Math.max(0, Math.min(image.width - width, center.x - half)),
    y: Math.max(0, Math.min(image.height - height, center.y - half)),
    width,
    height,
  }
}

export function moveCell(cell: GridCell, direction: Direction, grid = exploreGridSize): GridCell {
  const clampIndex = (value: number) => Math.max(0, Math.min(grid - 1, value))
  switch (direction) {
    case 'up':
      return { column: cell.column, row: clampIndex(cell.row - 1) }
    case 'down':
      return { column: cell.column, row: clampIndex(cell.row + 1) }
    case 'left':
      return { column: clampIndex(cell.column - 1), row: cell.row }
    case 'right':
      return { column: clampIndex(cell.column + 1), row: cell.row }
  }
}

export function cellToImagePoint(cell: GridCell, image: Size, grid = exploreGridSize): Point {
  return {
    x: Math.min(image.width - 1, Math.floor(((cell.column + 0.5) / grid) * image.width)),
    y: Math.min(image.height - 1, Math.floor(((cell.row + 0.5) / grid) * image.height)),
  }
}

export function describeCell(cell: GridCell, grid = exploreGridSize): string {
  const third = (index: number) => Math.min(2, Math.floor((index / grid) * 3))
  const vertical = ['superior', 'central', 'inferior'][third(cell.row)] ?? 'central'
  const horizontal = ['esquerda', 'centro', 'direita'][third(cell.column)] ?? 'centro'
  if (vertical === 'central' && horizontal === 'centro') return 'Centro da foto'
  if (horizontal === 'centro') return `Parte ${vertical}, ao centro`
  return `Parte ${vertical}, à ${horizontal}`
}
