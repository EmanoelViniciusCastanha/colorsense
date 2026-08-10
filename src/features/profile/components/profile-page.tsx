import { ClipboardList, Eye, Pencil, Trash2, UserPlus } from 'lucide-react-native'
import { useNavigation } from '@react-navigation/native'
import { useState } from 'react'
import { Alert, StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { ActionCard } from '@/components/ui/action-card'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { InfoRow } from '@/components/ui/info-row'
import { Notice } from '@/components/ui/notice'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { TextLink } from '@/components/ui/text-link'
import { TypeMark } from '@/components/ui/type-mark'
import type { ThemePreference } from '@/features/preferences/stores/use-theme-store'
import { ReportAttachment } from '@/features/profile/components/report-attachment'
import { useEraseDataMutation } from '@/features/profile/hooks/use-erase-data-mutation'
import { useProfileQuery } from '@/features/profile/hooks/use-profile-query'
import { useReportPicker } from '@/features/profile/hooks/use-report-picker'
import { useSaveProfileMutation } from '@/features/profile/hooks/use-save-profile-mutation'
import { reportFileService } from '@/features/profile/services/report-file-service'
import type { NewReportFile } from '@/features/profile/types/profile'
import { useLatestTestResultQuery } from '@/features/screening/hooks/use-latest-test-result-query'
import { useTheme } from '@/hooks/use-theme'
import type { TabScreenProps } from '@/router/route-types'
import { appRoutes } from '@/shared/constants/app-routes'
import { deficiencyTypeNames } from '@/shared/constants/deficiency-types'
import { space } from '@/shared/constants/theme-tokens'
import { conditionShortName, severityLabel } from '@/shared/functions/deficiency-names'
import { formatDate } from '@/shared/functions/format-date'

const themeOptions: readonly { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
  { value: 'system', label: 'Sistema' },
]

export function ProfilePage({ navigation }: TabScreenProps<'profile'>) {
  const rootNavigation = useNavigation()
  const { colors, preference, setPreference } = useTheme()
  const { data: profile = null } = useProfileQuery()
  const { data: lastTest = null } = useLatestTestResultQuery()
  const saveProfile = useSaveProfileMutation()
  const eraseData = useEraseDataMutation()
  const reportPicker = useReportPicker()
  const [error, setError] = useState<string | null>(null)

  const attachReport = async (picked: NewReportFile | null) => {
    if (!profile || !picked) return
    setError(null)
    try {
      await saveProfile.mutateAsync({
        type: profile.type,
        severity: profile.severity,
        report: picked,
        previous: profile,
      })
    } catch {
      setError('não foi possível anexar o laudo.')
    }
  }

  const viewReport = async () => {
    if (!profile?.report) return
    try {
      await reportFileService.open(profile.report)
    } catch {
      setError('não há um aplicativo para abrir este arquivo neste aparelho.')
    }
  }

  const confirmRemoveReport = () => {
    if (!profile) return
    Alert.alert(
      'Remover laudo?',
      'O arquivo será apagado deste aparelho. Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () =>
            saveProfile.mutate({
              type: profile.type,
              severity: profile.severity,
              report: { kind: 'none' },
              previous: profile,
            }),
        },
      ],
    )
  }

  const confirmErase = () => {
    Alert.alert(
      'Apagar meus dados?',
      'Perfil, laudo, resultados da triagem e preferências serão apagados deste aparelho. As avaliações do app (SUS) são mantidas. Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Apagar',
          style: 'destructive',
          onPress: () =>
            eraseData.mutate(undefined, {
              onSuccess: () =>
                rootNavigation.reset({ index: 0, routes: [{ name: appRoutes.welcome }] }),
            }),
        },
      ],
    )
  }

  const lastTestText = lastTest
    ? `Último teste em ${formatDate(lastTest.createdAt)}: ${lastTest.correct} de ${lastTest.total} acertos — ${
        lastTest.outcome === 'provavel_deficiencia'
          ? 'possível deficiência vermelho-verde.'
          : 'visão de cores provavelmente típica.'
      }`
    : 'Você ainda não fez o teste de triagem.'

  return (
    <Screen header={<ScreenHeader overline="Meu perfil" />}>
      {profile ? (
        <>
          <View style={styles.identity}>
            <TypeMark type={profile.type} size={48} />
            <View style={styles.flex}>
              <AppText variant="title1" accessibilityRole="header">
                {conditionShortName(profile.type, profile.severity)}
              </AppText>
              <AppText variant="body">{`Grau ${severityLabel(profile.severity).toLowerCase()}`}</AppText>
            </View>
          </View>
          <AppText variant="meta" tone="text2">
            {`Informado por você em ${formatDate(profile.updatedAt)}`}
          </AppText>
          <View style={[styles.rows, { borderTopColor: colors.line }]}>
            <InfoRow
              label="Tipo"
              value={deficiencyTypeNames[profile.type].pair}
              action={
                <TextLink
                  label="Alterar"
                  accessibilityLabel="Alterar tipo"
                  onPress={() => navigation.navigate(appRoutes.profileForm)}
                />
              }
            />
            <InfoRow
              label="Grau"
              value={severityLabel(profile.severity)}
              action={
                <TextLink
                  label="Alterar"
                  accessibilityLabel="Alterar grau"
                  onPress={() => navigation.navigate(appRoutes.profileForm)}
                />
              }
            />
          </View>
          <View style={styles.section}>
            <AppText variant="label" tone="text2" accessibilityRole="header">
              Laudo médico
            </AppText>
            <ReportAttachment
              fileName={profile.report?.name ?? null}
              onCamera={() => void reportPicker.fromCamera().then(attachReport)}
              onFiles={() => void reportPicker.fromFiles().then(attachReport)}
              onView={() => void viewReport()}
              onRemove={confirmRemoveReport}
            />
            {reportPicker.error ? (
              <Notice kind="error" live>
                {reportPicker.error}
              </Notice>
            ) : null}
            {error ? (
              <Notice kind="error" live>
                {error}
              </Notice>
            ) : null}
          </View>
          <Button
            label="Editar perfil"
            trailingIcon={Pencil}
            onPress={() => navigation.navigate(appRoutes.profileForm)}
          />
        </>
      ) : (
        <View style={styles.section}>
          <AppText variant="title1" accessibilityRole="header">
            Você ainda não tem um perfil
          </AppText>
          <AppText variant="body" tone="text2">
            Com um perfil, o app aplica a correção de cores adequada ao seu tipo de daltonismo.
          </AppText>
          <Button
            label="Criar perfil"
            icon={UserPlus}
            onPress={() => navigation.navigate(appRoutes.profileForm)}
          />
        </View>
      )}

      <View style={styles.section}>
        <AppText variant="label" tone="text2" accessibilityRole="header">
          Tema
        </AppText>
        <SegmentedControl
          label="Tema do aplicativo"
          options={themeOptions}
          value={preference}
          onChange={setPreference}
        />
      </View>

      <View style={styles.section}>
        <AppText variant="label" tone="text2" accessibilityRole="header">
          Triagem
        </AppText>
        <AppText variant="body">{lastTestText}</AppText>
        <ActionCard
          title={lastTest ? 'Refazer o teste de triagem' : 'Fazer o teste de triagem'}
          description="Cerca de 2 minutos. Não é diagnóstico."
          icon={Eye}
          onPress={() => navigation.navigate(appRoutes.screeningIntro)}
        />
      </View>

      <View style={styles.section}>
        <AppText variant="label" tone="text2" accessibilityRole="header">
          Pesquisa
        </AppText>
        <ActionCard
          title="Avaliar o app"
          description="Questionário SUS com 10 afirmações"
          icon={ClipboardList}
          accent="neutral"
          onPress={() => navigation.navigate(appRoutes.evaluation)}
        />
        <TextLink
          label="Ver e exportar avaliações"
          onPress={() => navigation.navigate(appRoutes.evaluationResults)}
        />
      </View>

      <Notice kind="warning">
        o ColorSense não faz diagnóstico. Esta é uma triagem e não substitui avaliação médica. Se
        notar mudanças na visão, procure um oftalmologista.
      </Notice>

      <Button
        variant="destructive"
        label="Apagar meus dados"
        icon={Trash2}
        loading={eraseData.isPending}
        onPress={confirmErase}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  identity: {
    flexDirection: 'row',
    gap: space.lg,
    alignItems: 'center',
  },
  flex: {
    flex: 1,
  },
  rows: {
    borderTopWidth: 1,
  },
  section: {
    gap: space.md,
  },
})
