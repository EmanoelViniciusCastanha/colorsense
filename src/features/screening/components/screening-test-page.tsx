import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, EyeOff } from 'lucide-react-native'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { AccessibilityInfo, Alert, StyleSheet, useWindowDimensions, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { PlateView } from '@/features/screening/components/plate-view'
import { screeningPlates } from '@/features/screening/constants/screening-plates'
import { scoreScreening } from '@/features/screening/functions/score-screening'
import {
  plateAnswerSchema,
  type PlateAnswerFormValues,
} from '@/features/screening/schemas/plate-answer-schema'
import type { PlateAnswer } from '@/features/screening/types/plate'
import { useScreeningStore } from '@/features/screening/stores/use-screening-store'
import { useLastScreeningStore } from '@/features/preferences/stores/use-last-screening-store'
import { useTheme } from '@/hooks/use-theme'
import type { RootScreenProps } from '@/router/route-types'
import { appRoutes } from '@/shared/constants/app-routes'
import { contentMaxWidth, space } from '@/shared/constants/theme-tokens'

const maxPlateSize = 360

export function ScreeningTestPage({ navigation }: RootScreenProps<'screening-test'>) {
  const { colors } = useTheme()
  const { width, height } = useWindowDimensions()
  const currentIndex = useScreeningStore((state) => state.currentIndex)
  const answerPlate = useScreeningStore((state) => state.answerPlate)
  const saveScore = useLastScreeningStore((state) => state.saveScore)

  const { control, handleSubmit, reset, formState } = useForm<PlateAnswerFormValues>({
    resolver: zodResolver(plateAnswerSchema),
    defaultValues: { answer: '' },
    mode: 'onChange',
  })

  const total = screeningPlates.length
  const plate = screeningPlates[currentIndex]
  const plateSize = Math.min(
    maxPlateSize,
    Math.min(width, contentMaxWidth) - space.lg * 2,
    height * 0.5,
  )

  useEffect(() => {
    if (plate) AccessibilityInfo.announceForAccessibility(`Placa ${currentIndex + 1} de ${total}`)
  }, [currentIndex, plate, total])

  const finishScreening = (answers: readonly PlateAnswer[]) => {
    const score = scoreScreening(screeningPlates, answers)
    saveScore(score)
    navigation.replace(appRoutes.screeningResult, { score })
  }

  const submitAnswer = (plateId: string, value: string | null) => {
    const answeredBefore = useScreeningStore.getState().answers.length
    answerPlate(plateId, value)
    const { answers } = useScreeningStore.getState()
    if (answers.length === answeredBefore) return
    reset({ answer: '' })
    if (answers.length >= total) finishScreening(answers)
  }

  const confirmLeave = () => {
    Alert.alert('Sair do teste?', 'As respostas desta tentativa serão descartadas.', [
      { text: 'Continuar teste', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => navigation.goBack() },
    ])
  }

  if (!plate) return null

  const onConfirm = handleSubmit(({ answer }) => submitAnswer(plate.id, answer))

  return (
    <Screen
      header={
        <ScreenHeader onBack={confirmLeave} overline={`Placa ${currentIndex + 1} de ${total}`} />
      }
      footer={
        <>
          <Button
            label="Confirmar"
            trailingIcon={ArrowRight}
            disabled={!formState.isValid}
            onPress={() => void onConfirm()}
            testID="confirm-answer"
          />
          <Button
            variant="secondary"
            label="Não vejo número"
            icon={EyeOff}
            onPress={() => submitAnswer(plate.id, null)}
            testID="no-number"
          />
        </>
      }
    >
      <View
        style={[styles.progress, { backgroundColor: colors.surface2 }]}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel="Progresso do teste"
        accessibilityValue={{
          min: 0,
          max: total,
          now: currentIndex + 1,
          text: `Placa ${currentIndex + 1} de ${total}`,
        }}
      >
        <View
          style={[
            styles.progressFill,
            { width: `${((currentIndex + 1) / total) * 100}%`, backgroundColor: colors.blue },
          ]}
        />
      </View>
      <View style={styles.plate}>
        <PlateView
          plate={plate}
          size={plateSize}
          label={`Placa ${currentIndex + 1}: círculo de pontos coloridos. Pode haver um número formado pelos pontos.`}
        />
      </View>
      <Controller
        control={control}
        name="answer"
        render={({ field }) => (
          <TextField
            testID="answer-input"
            label="Qual número você vê?"
            hint="Digite apenas números."
            value={field.value}
            onChangeText={(text) => field.onChange(text.replace(/\D/g, '').slice(0, 2))}
            onBlur={field.onBlur}
            keyboardType="number-pad"
            returnKeyType="done"
            maxLength={2}
            large
            onSubmitEditing={() => void onConfirm()}
          />
        )}
      />
      {plate.role === 'control' ? (
        <AppText variant="meta" tone="text2">
          Esta primeira placa é de controle: todas as pessoas devem conseguir ler o número.
        </AppText>
      ) : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  progress: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: 8,
  },
  plate: {
    alignItems: 'center',
  },
})
