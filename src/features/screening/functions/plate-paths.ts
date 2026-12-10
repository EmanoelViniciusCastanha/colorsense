import type { PlateDot } from '@/features/screening/types/plate'

export interface PlatePath {
  readonly fill: string
  readonly d: string
}

function round(value: number): number {
  return Math.round(value * 100) / 100
}

function circlePath(cx: number, cy: number, r: number): string {
  return `M${round(cx - r)} ${round(cy)}a${round(r)} ${round(r)} 0 1 0 ${round(r * 2)} 0a${round(r)} ${round(r)} 0 1 0 ${round(-r * 2)} 0`
}

export function plateDotPaths(
  dots: readonly PlateDot[],
  center: number,
  scale: number,
): readonly PlatePath[] {
  const byFill = new Map<string, string[]>()
  for (const dot of dots) {
    const segment = circlePath(center + dot.x * scale, center + dot.y * scale, dot.r * scale)
    const group = byFill.get(dot.fill)
    if (group) group.push(segment)
    else byFill.set(dot.fill, [segment])
  }
  return Array.from(byFill, ([fill, segments]) => ({ fill, d: segments.join('') }))
}
