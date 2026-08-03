import { Text, type TextProps } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import {
  maxFontScale,
  typography,
  type ColorTokens,
  type TypeVariant,
} from '@/shared/constants/theme-tokens'

export type TextTone = keyof Pick<
  ColorTokens,
  'text' | 'text2' | 'onInk' | 'onBlue' | 'onAmber' | 'amberText' | 'danger' | 'blue'
>

type Props = TextProps & {
  readonly variant?: TypeVariant
  readonly tone?: TextTone
}

export function AppText({ variant = 'body', tone = 'text', style, ...rest }: Props) {
  const { colors } = useTheme()
  return (
    <Text
      allowFontScaling
      maxFontSizeMultiplier={maxFontScale}
      style={[typography[variant], { color: colors[tone] }, style]}
      {...rest}
    />
  )
}
