import { Camera, Check, FileText, Trash2, Upload } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import { border, radius, space } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'

type Props = {
  readonly fileName: string | null
  readonly statusText?: string
  readonly onCamera: () => void
  readonly onFiles: () => void
  readonly onView?: () => void
  readonly onRemove: () => void
}

export function ReportAttachment({
  fileName,
  statusText = 'Anexado',
  onCamera,
  onFiles,
  onView,
  onRemove,
}: Props) {
  const { colors } = useTheme()
  if (!fileName) {
    return (
      <View
        style={[styles.empty, { borderColor: colors.outline, backgroundColor: colors.surface }]}
      >
        <View style={styles.fileRow}>
          <FileText color={colors.text} size={24} strokeWidth={2} accessible={false} />
          <View style={styles.flex}>
            <AppText variant="bodyStrong">Nenhum laudo anexado</AppText>
            <AppText variant="meta" tone="text2">
              Imagem (JPG, PNG) ou PDF
            </AppText>
          </View>
        </View>
        <View style={styles.buttons}>
          <Button compact variant="secondary" label="Fotografar" icon={Camera} onPress={onCamera} />
          <Button compact variant="secondary" label="Arquivo" icon={Upload} onPress={onFiles} />
        </View>
      </View>
    )
  }
  return (
    <View style={styles.attached}>
      <View
        style={styles.fileRow}
        accessible
        accessibilityLabel={`Laudo: ${fileName}. ${statusText}.`}
      >
        <FileText color={colors.text} size={24} strokeWidth={2} />
        <View style={styles.flex}>
          <AppText variant="bodyStrong" numberOfLines={2}>
            {fileName}
          </AppText>
          <View style={styles.status}>
            <Check color={colors.text2} size={14} strokeWidth={3} />
            <AppText variant="meta" tone="text2">
              {statusText}
            </AppText>
          </View>
        </View>
      </View>
      <View style={styles.buttons}>
        {onView ? <Button compact variant="secondary" label="Ver" onPress={onView} /> : null}
        <Button compact variant="secondary" label="Substituir" onPress={onFiles} />
        <Button compact variant="destructive" label="Remover" icon={Trash2} onPress={onRemove} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  empty: {
    borderWidth: border.control,
    borderStyle: 'dashed',
    borderRadius: radius.card,
    padding: space.lg,
    gap: space.md,
  },
  attached: {
    gap: space.md,
  },
  fileRow: {
    flexDirection: 'row',
    gap: space.md,
    alignItems: 'flex-start',
  },
  flex: {
    flex: 1,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
})
