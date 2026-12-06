import type {
  ScreeningOutcome,
  ScreeningSuggestion,
} from '@/features/screening/types/screening-score'

export interface ScreeningResultText {
  readonly title: string
  readonly description: string
}

export const screeningResultTexts: Record<ScreeningOutcome, ScreeningResultText> = {
  sem_sinais: {
    title: 'Sem sinais nesta triagem',
    description:
      'Todas as placas foram lidas como o esperado. A triagem é curta e não descarta uma deficiência leve.',
  },
  alterado: {
    title: 'Leitura diferente da esperada',
    description:
      'Pelo menos uma placa foi lida de outra forma. Isso pode ser sinal de daltonismo e pede uma avaliação completa com um oftalmologista.',
  },
  inconclusivo: {
    title: 'Resultado inconclusivo',
    description:
      'A primeira placa, de controle, deveria mostrar o número 12 para todas as pessoas. Confira o brilho da tela e os filtros do aparelho e refaça o teste. Este resultado não foi guardado.',
  },
}

export const suggestionTexts: Record<ScreeningSuggestion, ScreeningResultText> = {
  protan: {
    title: 'Padrão compatível com protanomalia',
    description:
      'As placas que você leu de outra forma apontam para o tipo protan: o vermelho tende a parecer mais escuro e a se confundir com verde e marrom.',
  },
  deutan: {
    title: 'Padrão compatível com deuteranomalia',
    description:
      'As placas que você leu de outra forma apontam para o tipo deutan, o mais frequente: verde, amarelo e vermelho tendem a se confundir.',
  },
  tritan: {
    title: 'Padrão compatível com tritanomalia',
    description:
      'As placas que você leu de outra forma apontam para o tipo tritan, bem mais raro: azul e verde, e amarelo e rosa, tendem a se confundir. Esse padrão também pode surgir por outras alterações nos olhos, por isso a consulta é ainda mais importante.',
  },
  vermelho_verde: {
    title: 'Dificuldade com vermelho e verde',
    description:
      'As placas não separaram os tipos protan e deutan. A correção sugerida começa pela deuteranomalia, o tipo mais frequente, e você pode comparar com a protanomalia.',
  },
}

export const medicalNotice =
  'isto é uma sugestão, não um diagnóstico. Procure um oftalmologista: só a consulta confirma se há daltonismo, qual é o tipo e qual é o grau, com exames como a série completa de Ishihara, o anomaloscópio ou o teste de Farnsworth-Munsell.'

export function readCountText(readAsNormal: number, total: number): string {
  const plates = total === 1 ? 'placa lida' : 'placas lidas'
  return `${readAsNormal} de ${total} ${plates} como o esperado`
}
