import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { AccessibilityInfo, Alert, StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { ChoiceCard } from '@/components/ui/choice-card'
import { Notice } from '@/components/ui/notice'
import { TextField } from '@/components/ui/text-field'
import {
  colorBlindnessOptions,
  likertOptions,
  susItemCount,
  susStatements,
} from '@/features/evaluation/constants/sus-statements'
import { useCreateEvaluationMutation } from '@/features/evaluation/hooks/use-create-evaluation-mutation'
import {
  evaluationFormSchema,
  evaluationSubmitSchema,
  type EvaluationFormValues,
} from '@/features/evaluation/schemas/evaluation-form-schema'
import { useTheme } from '@/hooks/use-theme'
import type { RootScreenProps } from '@/router/route-types'
import { appRoutes } from '@/shared/constants/app-routes'
import { space } from '@/shared/constants/theme-tokens'

const toHasColorBlindness = (answer: 'sim' | 'nao' | 'nao_sei') =>
  answer === 'nao_sei' ? null : answer === 'sim'

export function EvaluationPage({ navigation }: RootScreenProps<'evaluation'>) {
  const { colors } = useTheme()
  const createEvaluation = useCreateEvaluationMutation()
  const [page, setPage] = useState(0)

  const { control, handleSubmit } = useForm<EvaluationFormValues>({
    resolver: zodResolver(evaluationFormSchema),
    defaultValues: {
      nickname: '',
      colorBlindness: null,
      answers: Array.from({ length: susItemCount }, () => null),
    },
  })

  const itemIndex = page - 1
  const statement = susStatements[itemIndex]
  const [colorBlindness, answers] = useWatch({ control, name: ['colorBlindness', 'answers'] })
  const currentAnswer = itemIndex >= 0 ? (answers[itemIndex] ?? null) : null
  const lastPage = page === susItemCount
  const canAdvance = page === 0 ? colorBlindness !== null : currentAnswer !== null

  useEffect(() => {
    if (page > 0) {
      AccessibilityInfo.announceForAccessibility(`Afirmação ${page} de ${susItemCount}`)
    }
  }, [page])

  const goBack = () => {
    if (page > 0) {
      setPage(page - 1)
      return
    }
    Alert.alert('Sair da avaliação?', 'As respostas não serão salvas.', [
      { text: 'Continuar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => navigation.goBack() },
    ])
  }

  const onSubmit = handleSubmit(async (values) => {
    const parsed = evaluationSubmitSchema.safeParse(values)
    if (!parsed.success) return
    const saved = await createEvaluation.mutateAsync({
      nickname: parsed.data.nickname,
      hasColorBlindness: toHasColorBlindness(parsed.data.colorBlindness),
      answers: parsed.data.answers,
    })
    navigation.replace(appRoutes.evaluationDone, { score: saved.score })
  })

  return (
    <Screen
      header={
        <ScreenHeader
          onBack={goBack}
          overline={page === 0 ? 'Avaliação' : `Afirmação ${page} de ${susItemCount}`}
        />
      }
      footer={
        <View style={styles.footer}>
          {page > 0 ? (
            <Button
              compact
              variant="secondary"
              label="Anterior"
              icon={ArrowLeft}
              onPress={() => setPage(page - 1)}
            />
          ) : null}
          {lastPage ? (
            <Button
              compact
              label="Enviar"
              icon={Check}
              disabled={!canAdvance}
              loading={createEvaluation.isPending}
              onPress={() => void onSubmit()}
            />
          ) : (
            <Button
              compact
              label={page === 0 ? 'Começar' : 'Próxima'}
              icon={ArrowRight}
              disabled={!canAdvance}
              onPress={() => setPage(page + 1)}
            />
          )}
        </View>
      }
    >
      {page === 0 ? (
        <>
          <View style={styles.intro}>
            <AppText variant="title1" accessibilityRole="header">
              Avalie o ColorSense
            </AppText>
            <AppText variant="body" tone="text2">
              Qualquer pessoa pode participar, tendo ou não daltonismo. São 10 afirmações curtas do
              questionário SUS (System Usability Scale). As respostas ficam salvas somente neste
              aparelho.
            </AppText>
          </View>
          <Controller
            control={control}
            name="nickname"
            render={({ field, fieldState }) => (
              <TextField
                label="Apelido ou código do participante (opcional)"
                hint="Não use seu nome completo."
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                autoCapitalize="characters"
                maxLength={40}
              />
            )}
          />
          <View style={styles.choices}>
            <AppText variant="bodyStrong" accessibilityRole="header">
              Você tem daltonismo?
            </AppText>
            <Controller
              control={control}
              name="colorBlindness"
              render={({ field }) => (
                <View
                  accessibilityRole="radiogroup"
                  accessibilityLabel="Você tem daltonismo?"
                  style={styles.choices}
                >
                  {colorBlindnessOptions.map((option) => (
                    <ChoiceCard
                      key={option.value}
                      compact
                      title={option.label}
                      selected={field.value === option.value}
                      onPress={() => field.onChange(option.value)}
                    />
                  ))}
                </View>
              )}
            />
          </View>
        </>
      ) : (
        <>
          <View
            style={[styles.progress, { backgroundColor: colors.surface2 }]}
            accessible
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: susItemCount, now: page }}
          >
            <View
              style={[
                styles.progressFill,
                { width: `${(page / susItemCount) * 100}%`, backgroundColor: colors.blue },
              ]}
            />
          </View>
          <AppText variant="title2" accessibilityRole="header">
            {statement ?? ''}
          </AppText>
          <Controller
            key={itemIndex}
            control={control}
            name={`answers.${itemIndex}`}
            render={({ field }) => (
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel={statement}
                style={styles.choices}
              >
                {likertOptions.map((option) => (
                  <ChoiceCard
                    key={option.value}
                    compact
                    title={`${option.value} — ${option.label}`}
                    selected={field.value === option.value}
                    onPress={() => field.onChange(option.value)}
                  />
                ))}
              </View>
            )}
          />
        </>
      )}
      {createEvaluation.isError ? (
        <Notice kind="error" live>
          não foi possível salvar a avaliação.
        </Notice>
      ) : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  intro: {
    gap: space.sm,
  },
  choices: {
    gap: space.sm,
  },
  footer: {
    flexDirection: 'row',
    gap: space.sm,
  },
  progress: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: 8,
  },
})
