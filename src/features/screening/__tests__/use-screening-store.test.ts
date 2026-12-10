import { screeningPlates } from '@/features/screening/constants/screening-plates'
import { useScreeningStore } from '@/features/screening/stores/use-screening-store'

const firstId = screeningPlates[0]?.id ?? ''
const secondId = screeningPlates[1]?.id ?? ''

describe('sessão do teste', () => {
  beforeEach(() => useScreeningStore.getState().reset())

  it('registra a resposta normalizada da placa atual e avança', () => {
    useScreeningStore.getState().answerPlate(firstId, ' 12 ')
    useScreeningStore.getState().answerPlate(secondId, null)
    const { answers, currentIndex } = useScreeningStore.getState()
    expect(currentIndex).toBe(2)
    expect(answers).toEqual([
      { plateId: screeningPlates[0]?.id, value: '12' },
      { plateId: screeningPlates[1]?.id, value: null },
    ])
  })

  it('não registra respostas além da última placa', () => {
    for (const plate of screeningPlates) useScreeningStore.getState().answerPlate(plate.id, '1')
    useScreeningStore.getState().answerPlate(firstId, '1')
    expect(useScreeningStore.getState().answers).toHaveLength(screeningPlates.length)
    expect(useScreeningStore.getState().currentIndex).toBe(screeningPlates.length)
    useScreeningStore.getState().reset()
    expect(useScreeningStore.getState()).toMatchObject({ currentIndex: 0, answers: [] })
  })

  it('ignora a resposta de uma placa que não é mais a atual', () => {
    useScreeningStore.getState().answerPlate(firstId, null)
    useScreeningStore.getState().answerPlate(firstId, null)
    const { answers, currentIndex } = useScreeningStore.getState()
    expect(currentIndex).toBe(1)
    expect(answers).toEqual([{ plateId: firstId, value: null }])
  })
})
