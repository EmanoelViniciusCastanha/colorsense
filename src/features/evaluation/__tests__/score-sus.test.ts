import { gradeSus, scoreSus } from '@/features/evaluation/functions/score-sus'
import { evaluationSubmitSchema } from '@/features/evaluation/schemas/evaluation-form-schema'
import { susAnswersSchema, type SusAnswers } from '@/features/evaluation/schemas/sus-answers-schema'

describe('pontuação SUS', () => {
  it('melhor resposta possível = 100', () => {
    const best: SusAnswers = [5, 1, 5, 1, 5, 1, 5, 1, 5, 1]
    expect(scoreSus(best)).toBe(100)
  })

  it('pior resposta possível = 0', () => {
    expect(scoreSus([1, 5, 1, 5, 1, 5, 1, 5, 1, 5])).toBe(0)
  })

  it('tudo neutro = 50', () => {
    expect(scoreSus([3, 3, 3, 3, 3, 3, 3, 3, 3, 3])).toBe(50)
  })

  it('exemplo misto = 80', () => {
    expect(scoreSus([4, 2, 4, 1, 4, 2, 5, 2, 4, 2])).toBe(80)
  })

  it('exige 10 respostas', () => {
    expect(() => scoreSus([5, 1])).toThrow('10 respostas')
  })

  it('classifica a pontuação', () => {
    expect(gradeSus(80)).toEqual({ adjective: 'Bom', aboveAverage: true })
    expect(gradeSus(60).aboveAverage).toBe(false)
  })

  it('valida as respostas com zod', () => {
    expect(susAnswersSchema.safeParse([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]).success).toBe(true)
    expect(susAnswersSchema.safeParse([5, 1, 9, 1, 5, 1, 5, 1, 5, 1]).success).toBe(false)
    expect(susAnswersSchema.safeParse([5, 1]).success).toBe(false)
  })

  it('o formulário só é enviado completo', () => {
    const incomplete = {
      nickname: 'P01',
      colorBlindness: 'sim',
      answers: [5, 1, 5, 1, 5, 1, 5, 1, 5, null],
    }
    expect(evaluationSubmitSchema.safeParse(incomplete).success).toBe(false)
    expect(
      evaluationSubmitSchema.safeParse({ ...incomplete, answers: [5, 1, 5, 1, 5, 1, 5, 1, 5, 1] })
        .success,
    ).toBe(true)
  })
})
