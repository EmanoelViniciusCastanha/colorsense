import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { AppText } from '@/components/ui/app-text'
import {
  choiceReason,
  explainFinding,
} from '@/features/screening/functions/describe-screening-result'
import type {
  PlateFinding,
  ScreeningSuggestion,
  TypeEvidence,
} from '@/features/screening/types/screening-score'
import { useTheme } from '@/hooks/use-theme'
import { border, radius, space } from '@/shared/constants/theme-tokens'

interface SuggestionReasonsProps {
  readonly title: string
  readonly suggestion: ScreeningSuggestion
  readonly evidence: TypeEvidence
  readonly findings: readonly PlateFinding[]
  readonly children?: ReactNode
}

export function SuggestionReasons({
  title,
  suggestion,
  evidence,
  findings,
  children,
}: SuggestionReasonsProps) {
  const { colors } = useTheme()
  const reasons = findings.map(explainFinding)
  const conclusion = choiceReason(suggestion, evidence)

  return (
    <View
      testID="suggestion-reasons"
      style={[styles.card, { borderColor: colors.line, backgroundColor: colors.surface }]}
    >
      <AppText variant="title2" accessibilityRole="header">
        {title}
      </AppText>
      {reasons.map((reason) => (
        <View key={reason} style={[styles.reason, { borderTopColor: colors.line }]}>
          <AppText variant="body">{reason}</AppText>
        </View>
      ))}
      <View style={[styles.reason, { borderTopColor: colors.line }]}>
        <AppText variant="bodyStrong">{conclusion}</AppText>
      </View>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: space.sm,
    padding: space.lg,
    borderWidth: border.hairline,
    borderRadius: radius.card,
  },
  reason: {
    borderTopWidth: border.hairline,
    paddingTop: space.sm,
  },
})
