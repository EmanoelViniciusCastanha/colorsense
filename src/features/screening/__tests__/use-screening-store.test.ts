import { screeningPlates } from '@/features/screening/constants/screening-plates'
import { useScreeningStore } from '@/features/screening/stores/use-screening-store'

describe('sessão do teste', () => {
  beforeEach(() => useScreeningStore.getState().reset())

  it('registra a resposta normalizada da placa atual e avança', () => {
    useScreeningStore.getState().answerCurrent(' 12 ')
    useScreeningStore.getState().answerCurrent(null)
    const { answers, currentIndex } = useScreeningStore.getState()
    expect(currentIndex).toBe(2)
    expect(answers).toEqual([
      { plateId: screeningPlates[0]?.id, value: '12' },
      { plateId: screeningPlates[1]?.id, value: null },
    ])
  })

  it('não registra respostas além da última placa', () => {
    for (let index = 0; index < screeningPlates.length + 3; index += 1) {
      useScreeningStore.getState().answerCurrent('1')
    }
    expect(useScreeningStore.getState().answers).toHaveLength(screeningPlates.length)
    expect(useScreeningStore.getState().currentIndex).toBe(screeningPlates.length)
    useScreeningStore.getState().reset()
    expect(useScreeningStore.getState()).toMatchObject({ currentIndex: 0, answers: [] })
  })
})
