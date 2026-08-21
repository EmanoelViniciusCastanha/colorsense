import type { ScreeningScore } from '@/features/screening/types/screening-score'
import { deficiencyTypeNames } from '@/shared/constants/deficiency-types'

export interface ScreeningResultDescription {
  readonly kind: 'deficiency' | 'typical' | 'inconclusive'
  readonly title: string
  readonly description: string
}

export function describeScreeningScore(score: ScreeningScore): ScreeningResultDescription {
  if (!score.controlPassed) {
    return {
      kind: 'inconclusive',
      title: 'Resultado inconclusivo',
      description:
        'A placa de demonstração deveria ser visível para quase todas as pessoas. Verifique o brilho da tela, desligue filtros de cor e refaça o teste. Este resultado não foi salvo.',
    }
  }
  if (score.outcome === 'provavel_deficiencia') {
    const suggestion = score.suggestedType
      ? ` (padrão mais próximo: ${deficiencyTypeNames[score.suggestedType].anomaly})`
      : ''
    return {
      kind: 'deficiency',
      title: 'Possível deficiência de visão de cores',
      description: `Você teve dificuldade em ${score.redGreenErrors} de ${score.redGreenTotal} placas vermelho-verde. Isso pode indicar uma deficiência do tipo vermelho-verde${suggestion}.`,
    }
  }
  return {
    kind: 'typical',
    title: 'Visão de cores provavelmente típica',
    description: `Você identificou bem as placas vermelho-verde (${score.redGreenTotal - score.redGreenErrors} de ${score.redGreenTotal}).`,
  }
}
