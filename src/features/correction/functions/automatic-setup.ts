import type { ShizukuGrantResult, ShizukuStatus } from '@modules/color-correction'

import type { NoticeKind } from '@/components/ui/notice'

export const wirelessDebuggingSdk = 30

export type SetupStep = 'install' | 'start' | 'update' | 'grant' | 'computer_only'

export function setupStep(status: ShizukuStatus, sdk: number): SetupStep {
  switch (status) {
    case 'ready':
    case 'needs_permission':
      return 'grant'
    case 'outdated':
      return 'update'
    case 'not_running':
      return 'start'
    case 'not_installed':
      return sdk >= wirelessDebuggingSdk ? 'install' : 'computer_only'
  }
}

export interface SetupStepText {
  readonly description: string
  readonly action: string | null
}

export const setupStepTexts: Record<SetupStep, SetupStepText> = {
  install: {
    description:
      'Instale o Shizuku, um app gratuito que usa a depuração sem fio do próprio Android para fazer a liberação, sem computador.',
    action: 'Instalar o Shizuku',
  },
  start: {
    description:
      'Abra o Shizuku e inicie o serviço pela depuração sem fio: ative as opções do desenvolvedor, ligue a depuração sem fio e siga o pareamento indicado no Shizuku. Depois, volte para cá.',
    action: 'Abrir o Shizuku',
  },
  update: {
    description: 'O Shizuku instalado é antigo demais. Atualize o Shizuku e volte para cá.',
    action: 'Atualizar o Shizuku',
  },
  grant: {
    description:
      'O Shizuku está ativo. Toque no botão e permita o acesso do ColorSense. A liberação é feita uma única vez e continua valendo depois de reiniciar o aparelho.',
    action: 'Liberar o controle automático',
  },
  computer_only: {
    description:
      'Sem computador, a liberação usa a depuração sem fio, que existe a partir do Android 11. Nesta versão, use o comando pelo computador.',
    action: null,
  },
}

export interface GrantNotice {
  readonly kind: NoticeKind
  readonly prefix: string
  readonly text: string
}

export function grantResultNotice(result: ShizukuGrantResult): GrantNotice | null {
  switch (result) {
    case 'granted':
      return {
        kind: 'info',
        prefix: 'Pronto:',
        text: 'o ColorSense agora liga a correção e escolhe o tipo e a intensidade sozinho. O Shizuku já pode ser fechado ou desinstalado.',
      }
    case 'denied':
      return {
        kind: 'warning',
        prefix: 'Não autorizado:',
        text: 'o Shizuku não deu acesso ao ColorSense. Tente de novo e toque em "Permitir".',
      }
    case 'not_installed':
    case 'not_running':
      return {
        kind: 'warning',
        prefix: 'Shizuku parado:',
        text: 'inicie o serviço no Shizuku e tente de novo. Se ele já estiver ativo, feche e abra o ColorSense.',
      }
    case 'outdated':
      return {
        kind: 'warning',
        prefix: 'Shizuku antigo:',
        text: 'atualize o Shizuku e tente de novo.',
      }
    case 'failed':
      return {
        kind: 'error',
        prefix: 'Não funcionou:',
        text: 'a liberação pelo Shizuku falhou. Tente de novo ou use o comando pelo computador.',
      }
    case 'needs_permission':
    case 'ready':
      return null
  }
}
