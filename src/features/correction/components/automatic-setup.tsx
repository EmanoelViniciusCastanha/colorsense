import { ExternalLink, ShieldCheck } from 'lucide-react-native'
import { Platform, StyleSheet, View } from 'react-native'

import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { ComputerSetup } from '@/features/correction/components/computer-setup'
import {
  grantResultNotice,
  setupStep,
  setupStepTexts,
} from '@/features/correction/functions/automatic-setup'
import type { useColorCorrection } from '@/features/correction/hooks/use-color-correction'
import { space } from '@/shared/constants/theme-tokens'

interface AutomaticSetupProps {
  readonly correction: ReturnType<typeof useColorCorrection>
}

export function AutomaticSetup({ correction }: AutomaticSetupProps) {
  const sdk = typeof Platform.Version === 'number' ? Platform.Version : 0
  const step = setupStep(correction.shizuku, sdk)
  const text = setupStepTexts[step]
  const notice = correction.grantResult ? grantResultNotice(correction.grantResult) : null

  return (
    <View style={styles.section}>
      <AppText variant="title2" accessibilityRole="header">
        Controle automático (opcional)
      </AppText>
      <AppText variant="body" tone="text2">
        Com uma liberação feita uma única vez, o ColorSense liga a correção no tipo sugerido, ajusta
        a intensidade e deixa desligar direto pela notificação, sem passar pelas configurações.
      </AppText>

      <View style={styles.step}>
        <AppText variant="bodyStrong" accessibilityRole="header">
          Pelo próprio celular
        </AppText>
        <AppText variant="body" tone="text2">
          {text.description}
        </AppText>
        {notice ? (
          <Notice kind={notice.kind} prefix={notice.prefix} live>
            {notice.text}
          </Notice>
        ) : null}
        {step === 'grant' ? (
          <Button
            label={text.action ?? ''}
            icon={ShieldCheck}
            loading={correction.granting}
            disabled={correction.granting}
            onPress={() => void correction.grantWithShizuku()}
            testID="grant-with-shizuku"
          />
        ) : text.action ? (
          <Button
            variant="secondary"
            label={text.action}
            icon={ExternalLink}
            onPress={correction.openShizuku}
            testID="open-shizuku"
          />
        ) : null}
      </View>

      <ComputerSetup />
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    gap: space.md,
  },
  step: {
    gap: space.sm,
  },
})
