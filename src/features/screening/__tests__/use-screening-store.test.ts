import { plateSpecs } from '@/features/screening/constants/plate-specs'
import { useScreeningStore } from '@/features/screening/stores/use-screening-store'

describe('sessão da triagem (zustand)', () => {
  beforeEach(() => useScreeningStore.getState().reset())

  it('registra a resposta normalizada da placa atual e avança', () => {
    useScreeningStore.getState().answerCurrent(' 12 ')
    useScreeningStore.getState().answerCurrent(null)
    const { answers, currentIndex } = useScreeningStore.getState()
    expect(currentIndex).toBe(2)
    expect(answers).toEqual([
      { plateId: plateSpecs[0]?.id, value: '12' },
      { plateId: plateSpecs[1]?.id, value: null },
    ])
  })

  it('não registra respostas além da última placa', () => {
    for (let index = 0; index < plateSpecs.length + 3; index += 1) {
      useScreeningStore.getState().answerCurrent('1')
    }
    expect(useScreeningStore.getState().answers).toHaveLength(plateSpecs.length)
  })
})
