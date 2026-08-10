import { zodResolver } from '@hookform/resolvers/zod'
import { Check } from 'lucide-react-native'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Alert, StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { ChoiceCard } from '@/components/ui/choice-card'
import { Notice } from '@/components/ui/notice'
import { SectionTitle } from '@/components/ui/section-title'
import { StepSlider } from '@/components/ui/step-slider'
import { TextLink } from '@/components/ui/text-link'
import { TypeMark } from '@/components/ui/type-mark'
import { ReportAttachment } from '@/features/profile/components/report-attachment'
import { defaultSeverity } from '@/features/profile/constants/profile-defaults'
import { useProfileQuery } from '@/features/profile/hooks/use-profile-query'
import { useReportPicker } from '@/features/profile/hooks/use-report-picker'
import { useSaveProfileMutation } from '@/features/profile/hooks/use-save-profile-mutation'
import {
  profileFormSchema,
  profileSubmitSchema,
  type ProfileFormValues,
} from '@/features/profile/schemas/profile-form-schema'
import { useFinishOnboarding } from '@/hooks/use-finish-onboarding'
import type { RootScreenProps } from '@/router/route-types'
import { appRoutes } from '@/shared/constants/app-routes'
import {
  deficiencyTypeNames,
  deficiencyTypes,
  severityStepLabels,
} from '@/shared/constants/deficiency-types'
import { space } from '@/shared/constants/theme-tokens'
import {
  conditionName,
  severityLabel,
  severityToStep,
  stepToSeverity,
  toSeverityStep,
} from '@/shared/functions/deficiency-names'

export function ProfileFormPage({ navigation, route }: RootScreenProps<'profile-form'>) {
  const { data: profile = null } = useProfileQuery()
  const saveProfile = useSaveProfileMutation()
  const finishOnboarding = useFinishOnboarding()
  const reportPicker = useReportPicker()
  const suggestedType = route.params?.suggestedType
  const editing = profile !== null

  const { control, handleSubmit, setValue } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      type: suggestedType ?? profile?.type ?? null,
      severityStep: severityToStep(profile?.severity ?? defaultSeverity),
      report: profile?.report ? { kind: 'existing', report: profile.report } : { kind: 'none' },
    },
  })

  const [type, severityStep, report] = useWatch({
    control,
    name: ['type', 'severityStep', 'report'],
  })
  const severity = stepToSeverity(toSeverityStep(severityStep))
  const reportName =
    report.kind === 'new' ? report.name : report.kind === 'existing' ? report.report.name : null

  const pickReport = async (source: 'camera' | 'files') => {
    const picked =
      source === 'camera' ? await reportPicker.fromCamera() : await reportPicker.fromFiles()
    if (picked) setValue('report', picked, { shouldDirty: true })
  }

  const confirmRemoveReport = () => {
    Alert.alert('Remover laudo?', 'O arquivo será apagado deste aparelho ao salvar o perfil.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: () => setValue('report', { kind: 'none' }, { shouldDirty: true }),
      },
    ])
  }

  const onSubmit = handleSubmit(async (values) => {
    const parsed = profileSubmitSchema.safeParse(values)
    if (!parsed.success) return
    await saveProfile.mutateAsync({
      type: parsed.data.type,
      severity: stepToSeverity(toSeverityStep(parsed.data.severityStep)),
      report: parsed.data.report,
      previous: profile,
    })
    if (editing && navigation.canGoBack()) navigation.goBack()
    else finishOnboarding(appRoutes.home)
  })

  return (
    <Screen
      header={
        <ScreenHeader
          onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
          overline={editing ? 'Editar perfil' : 'Criar perfil'}
        />
      }
      footer={
        <>
          {!type ? (
            <AppText variant="meta" tone="text2" accessibilityLiveRegion="polite">
              Escolha um tipo de daltonismo para salvar.
            </AppText>
          ) : null}
          <Button
            label="Salvar perfil"
            trailingIcon={Check}
            onPress={() => void onSubmit()}
            disabled={!type}
            loading={saveProfile.isPending}
            testID="save-profile"
          />
        </>
      }
    >
      <View style={styles.intro}>
        <AppText variant="title1" accessibilityRole="header">
          Seu perfil de visão
        </AppText>
        <AppText variant="body" tone="text2">
          Use o tipo e o grau que constam no seu laudo ou que o seu médico informou.
        </AppText>
      </View>
      <Notice kind="info" prefix="Atenção:">
        O app não identifica o seu tipo de daltonismo. Ele usa a informação que você fornece.
      </Notice>
      {suggestedType && route.params?.fromScreening ? (
        <Notice kind="warning" prefix="Sugestão da triagem:">
          {`${deficiencyTypeNames[suggestedType].anomaly} foi pré-selecionada. Confirme ou altere — a escolha final é sua. A triagem não substitui avaliação médica.`}
        </Notice>
      ) : null}

      <View style={styles.section}>
        <SectionTitle number="01" title="Tipo de daltonismo" />
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel="Tipo de daltonismo"
              style={styles.choices}
            >
              {deficiencyTypes.map((option) => (
                <ChoiceCard
                  key={option}
                  testID={`type-${option}`}
                  title={deficiencyTypeNames[option].pair}
                  description={deficiencyTypeNames[option].perception}
                  selected={field.value === option}
                  onPress={() => field.onChange(option)}
                  leading={<TypeMark type={option} />}
                />
              ))}
            </View>
          )}
        />
        <AppText variant="meta" tone="text2">
          Não sabe o seu tipo? Procure um oftalmologista para uma avaliação, ou faça a triagem do
          app.
        </AppText>
        <TextLink
          label="Fazer o teste de triagem"
          onPress={() => navigation.navigate(appRoutes.screeningIntro)}
        />
      </View>

      <View style={styles.section}>
        <SectionTitle
          number="02"
          title="Grau"
          aside={<AppText variant="bodyStrong">{severityLabel(severity)}</AppText>}
        />
        <AppText variant="meta" tone="text2">
          No perfil:{' '}
          <AppText variant="metaStrong">
            {type ? conditionName(type, severity) : 'escolha um tipo acima'}
          </AppText>
        </AppText>
        <Controller
          control={control}
          name="severityStep"
          render={({ field }) => (
            <StepSlider
              testID="severity-slider"
              label="Grau do daltonismo"
              steps={severityStepLabels}
              index={field.value}
              onChange={(index) => field.onChange(toSeverityStep(index))}
              valueDescription={type ? conditionName(type, severity) : undefined}
            />
          )}
        />
      </View>

      <View style={styles.section}>
        <SectionTitle
          number="03"
          title="Laudo médico"
          aside={
            <AppText variant="meta" tone="text2">
              opcional
            </AppText>
          }
        />
        <ReportAttachment
          fileName={reportName}
          statusText={report.kind === 'new' ? 'Pronto para salvar' : 'Anexado'}
          onCamera={() => void pickReport('camera')}
          onFiles={() => void pickReport('files')}
          onRemove={confirmRemoveReport}
        />
        {reportPicker.error ? (
          <Notice kind="error" live>
            {reportPicker.error}
          </Notice>
        ) : null}
        <AppText variant="meta" tone="text2">
          O laudo fica salvo somente neste aparelho. Nada é enviado para a internet.
        </AppText>
      </View>
      {saveProfile.isError ? (
        <Notice kind="error" live>
          não foi possível salvar o perfil. Tente novamente.
        </Notice>
      ) : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  intro: {
    gap: space.sm,
  },
  section: {
    gap: space.md,
  },
  choices: {
    gap: space.sm,
  },
})
