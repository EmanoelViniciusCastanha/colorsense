import {
  grantResultNotice,
  setupStep,
  setupStepTexts,
  wirelessDebuggingSdk,
} from '@/features/correction/functions/automatic-setup'
import { guidedSteps, systemMatch } from '@/features/correction/functions/guided-correction'

describe('modo guiado', () => {
  it('compara a correção do sistema com o tipo sugerido', () => {
    expect(systemMatch(null, null, 'deutan')).toBe('unknown')
    expect(systemMatch(false, 'deutan', 'deutan')).toBe('off')
    expect(systemMatch(true, 'protan', null)).toBe('on')
    expect(systemMatch(true, 'deutan', 'deutan')).toBe('matches')
    expect(systemMatch(true, 'protan', 'deutan')).toBe('different')
  })

  it('indica no passo a passo o tipo a escolher', () => {
    const steps = guidedSteps('Protanomalia (vermelho-verde)')
    expect(steps).toHaveLength(5)
    expect(steps[2]).toBe('Escolha "Protanomalia (vermelho-verde)".')
  })
})

describe('liberação pelo próprio celular', () => {
  it('segue a ordem instalar, iniciar e liberar', () => {
    expect(setupStep('not_installed', 34)).toBe('install')
    expect(setupStep('not_running', 34)).toBe('start')
    expect(setupStep('outdated', 34)).toBe('update')
    expect(setupStep('needs_permission', 34)).toBe('grant')
    expect(setupStep('ready', 34)).toBe('grant')
  })

  it('sem depuração sem fio (antes do Android 11), indica o computador', () => {
    expect(wirelessDebuggingSdk).toBe(30)
    expect(setupStep('not_installed', 29)).toBe('computer_only')
    expect(setupStepTexts.computer_only.action).toBeNull()
    expect(setupStep('ready', 29)).toBe('grant')
  })

  it('explica cada resultado da liberação', () => {
    expect(grantResultNotice('granted')?.kind).toBe('info')
    expect(grantResultNotice('denied')?.kind).toBe('warning')
    expect(grantResultNotice('not_running')?.kind).toBe('warning')
    expect(grantResultNotice('failed')?.kind).toBe('error')
    expect(grantResultNotice('ready')).toBeNull()
  })
})
