import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView, type Edge } from 'react-native-safe-area-context'
import { useTheme } from '@/hooks/use-theme'
import { contentMaxWidth, space } from '@/shared/constants/theme-tokens'

type Props = {
  readonly children: ReactNode
  readonly header?: ReactNode
  readonly footer?: ReactNode
  readonly edges?: readonly Edge[]
  readonly testID?: string
}

export function Screen({
  children,
  header,
  footer,
  edges = ['top', 'left', 'right'],
  testID,
}: Props) {
  const { colors } = useTheme()
  return (
    <SafeAreaView
      testID={testID}
      edges={edges}
      style={[styles.safe, { backgroundColor: colors.bg }]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {header ? <View style={styles.centered}>{header}</View> : null}
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>{children}</View>
        </ScrollView>
        {footer ? (
          <View
            style={[styles.footer, { borderTopColor: colors.line, backgroundColor: colors.bg }]}
          >
            <View style={styles.footerContent}>{footer}</View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  centered: {
    width: '100%',
    maxWidth: contentMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: space.lg,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: space.lg,
    paddingBottom: space.xxxl,
  },
  content: {
    width: '100%',
    maxWidth: contentMaxWidth,
    alignSelf: 'center',
    gap: space.xl,
  },
  footer: {
    borderTopWidth: 1,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  footerContent: {
    width: '100%',
    maxWidth: contentMaxWidth,
    alignSelf: 'center',
    gap: space.sm,
  },
})
