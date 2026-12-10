import { act, renderHook } from '@testing-library/react-native'

import { useColorCorrection } from '@/features/correction/hooks/use-color-correction'
import { colorCorrectionService } from '@/features/correction/services/color-correction-service'

jest.mock('@/hooks/use-refresh-on-resume', () => ({ useRefreshOnResume: jest.fn() }))

describe('useColorCorrection', () => {
  afterEach(() => jest.restoreAllMocks())

  it('encerra a liberação e mostra falha quando o Shizuku lança erro', async () => {
    jest
      .spyOn(colorCorrectionService, 'grantWithShizuku')
      .mockRejectedValue(new Error('binder morto'))
    const { result } = await renderHook(() => useColorCorrection())

    await act(() => result.current.grantWithShizuku())

    expect(result.current.granting).toBe(false)
    expect(result.current.grantResult).toBe('failed')
  })

  it('guarda o resultado da liberação', async () => {
    jest.spyOn(colorCorrectionService, 'grantWithShizuku').mockResolvedValue('denied')
    const { result } = await renderHook(() => useColorCorrection())

    await act(() => result.current.grantWithShizuku())

    expect(result.current.granting).toBe(false)
    expect(result.current.grantResult).toBe('denied')
  })
})
