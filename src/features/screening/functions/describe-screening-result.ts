import type {
  PlateFinding,
  ScreeningOutcome,
  ScreeningSuggestion,
  TypeEvidence,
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

const pointsText: Record<ScreeningSuggestion, string> = {
  protan: 'o tipo protan',
  deutan: 'o tipo deutan',
  tritan: 'o tipo tritan',
  vermelho_verde: 'dificuldade com vermelho e verde, sem separar o tipo',
}

function readingText(finding: PlateFinding): string {
  return finding.answer === null ? 'você não viu número' : `você leu ${finding.answer}`
}

export function explainFinding(finding: PlateFinding): string {
  const plate = `Placa ${finding.position} (${finding.plateName})`
  const points = finding.points ? `Aponta ${pointsText[finding.points]}.` : 'Não aponta um tipo.'
  if (finding.expected === null) {
    return `${plate}: ${readingText(finding)}, mas nesta placa quem tem visão típica não vê número. ${points}`
  }
  if (finding.missing.length === 0 || finding.points === null) {
    return `${plate}: ${readingText(finding)} em vez de ${finding.expected}. ${points}`
  }
  if (finding.expected.length === 1) {
    return `${plate}: o ${finding.expected} não apareceu para você. Essa placa foi feita para o número sumir para quem tem ${pointsText[finding.points]}.`
  }
  if (finding.missing.length === finding.expected.length) {
    return `${plate}: nenhum dos algarismos de ${finding.expected} apareceu. ${points}`
  }
  const seen = [...finding.expected].filter((digit) => !finding.missing.includes(digit)).join('')
  return `${plate}: você viu só o ${seen}. O ${finding.missing.join('')} é o algarismo que some para ${pointsText[finding.points]}, e por separar os tipos essa placa conta em dobro.`
}

function pointsCount(value: number): string {
  return `${value} ${value === 1 ? 'ponto' : 'pontos'}`
}

export function choiceReason(suggestion: ScreeningSuggestion, evidence: TypeEvidence): string {
  switch (suggestion) {
    case 'protan':
      return `Somando as placas, o tipo protan ficou com ${pointsCount(evidence.protan)} e o deutan com ${pointsCount(evidence.deutan)}. Por isso o app escolheu a protanomalia.`
    case 'deutan':
      return `Somando as placas, o tipo deutan ficou com ${pointsCount(evidence.deutan)} e o protan com ${pointsCount(evidence.protan)}. Por isso o app escolheu a deuteranomalia.`
    case 'tritan':
      return 'Só as placas feitas para o tipo tritan foram lidas de outra forma. Por isso o app escolheu a tritanomalia.'
    case 'vermelho_verde':
      return 'As placas apontaram vermelho e verde, mas não separaram protan de deutan. Por isso o app escolheu a deuteranomalia, o tipo mais frequente. Se as cores não melhorarem, compare com a protanomalia.'
  }
}
