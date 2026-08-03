import { fireEvent, render, screen } from '@testing-library/react-native'

import { Button } from '@/components/ui/button'
import { ChoiceCard } from '@/components/ui/choice-card'
import { ColorChip } from '@/components/ui/color-chip'
import { CorrectionToggle } from '@/components/ui/correction-toggle'
import { RangeSlider } from '@/components/ui/range-slider'
import { snapToStep } from '@/components/ui/slider-track'

describe('componentes acessíveis', () => {
  it('ChoiceCard expõe papel de rádio e estado selecionado com texto, não só cor', async () => {
    const onPress = jest.fn()
    await render(
      <ChoiceCard
        title="Deuteranopia / Deuteranomalia"
        description="Menor percepção do verde."
        selected
        onPress={onPress}
      />,
    )
    const radio = screen.getByRole('radio')
    expect(radio).toBeChecked()
    expect(screen.getByText('✓ Selecionado')).toBeTruthy()
    await fireEvent.press(radio)
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('CorrectionToggle é um switch com a palavra do estado', async () => {
    const onValueChange = jest.fn()
    await render(<CorrectionToggle value={false} onValueChange={onValueChange} />)
    const toggle = screen.getByRole('switch', { name: 'Correção de cores' })
    expect(toggle).not.toBeChecked()
    expect(screen.getByText('Desligada')).toBeTruthy()
    await fireEvent.press(toggle)
    expect(onValueChange).toHaveBeenCalledWith(true)
  })

  it('Button desabilitado não dispara e anuncia o estado', async () => {
    const onPress = jest.fn()
    await render(<Button label="Salvar perfil" onPress={onPress} disabled />)
    const button = screen.getByRole('button', { name: 'Salvar perfil' })
    expect(button).toBeDisabled()
    await fireEvent.press(button)
    expect(onPress).not.toHaveBeenCalled()
  })

  it('RangeSlider é ajustável por leitor de tela (incrementar/decrementar)', async () => {
    const onChange = jest.fn()
    await render(
      <RangeSlider
        label="Intensidade"
        value={0.7}
        onChange={onChange}
        minLabel="Suave"
        maxLabel="Máxima"
      />,
    )
    const slider = screen.getByRole('adjustable', { name: 'Intensidade' })
    expect(slider).toHaveAccessibilityValue({ text: '70%' })
    await fireEvent(slider, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } })
    expect(onChange).toHaveBeenCalledWith(0.8)
  })

  it('RangeSlider desabilitado não responde à intensidade', async () => {
    const onChange = jest.fn()
    await render(
      <RangeSlider
        label="Intensidade"
        value={0.7}
        onChange={onChange}
        minLabel="Suave"
        maxLabel="Máxima"
        disabled
        disabledHint="Ligue a correção para ajustar a intensidade."
      />,
    )
    const slider = screen.getByRole('adjustable', { name: 'Intensidade' })
    await fireEvent(slider, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } })
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByText('Ligue a correção para ajustar a intensidade.')).toBeTruthy()
  })

  it('ColorChip mostra nome, descrição e códigos', async () => {
    await render(
      <ColorChip
        name="Vermelho"
        description="Vermelho escuro, tom quente"
        hex="#B5332A"
        rgb={{ r: 181, g: 51, b: 42 }}
      />,
    )
    expect(screen.getByText('Vermelho')).toBeTruthy()
    expect(screen.getByText('HEX #B5332A  |  RGB 181 51 42')).toBeTruthy()
  })

  it('o passo do controle deslizante é arredondado e limitado', () => {
    expect(snapToStep(0.74, 0, 1, 0.1)).toBe(0.7)
    expect(snapToStep(1.4, 0, 1, 0.1)).toBe(1)
    expect(snapToStep(-3, 0, 3, 1)).toBe(0)
  })
})
