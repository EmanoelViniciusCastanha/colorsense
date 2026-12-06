import type { DeficiencyType } from '@/shared/constants/deficiency-types'

export type SystemMatch = 'unknown' | 'off' | 'on' | 'matches' | 'different'

export function systemMatch(
  enabled: boolean | null,
  mode: DeficiencyType | null,
  suggested: DeficiencyType | null,
): SystemMatch {
  if (enabled === null) return 'unknown'
  if (!enabled) return 'off'
  if (suggested === null) return 'on'
  return mode === suggested ? 'matches' : 'different'
}

export function guidedSteps(modeTitle: string): readonly string[] {
  return [
    'Toque em "Abrir a correção de cores do Android".',
    'Ligue a opção "Usar correção de cor".',
    `Escolha "${modeTitle}".`,
    'Se houver o ajuste de intensidade, deixe o padrão do Android e mude só se as cores não ficarem mais fáceis de separar.',
    'Volte ao ColorSense para conferir.',
  ]
}
