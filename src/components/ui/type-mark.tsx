import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg'
import { deficiencyTypeNames, type DeficiencyType } from '@/shared/constants/deficiency-types'
import { useTheme } from '@/hooks/use-theme'
import { fonts } from '@/shared/constants/theme-tokens'

type Props = {
  readonly type: DeficiencyType
  readonly size?: number
}

export function TypeMark({ type, size = 32 }: Props) {
  const { colors } = useTheme()
  const stroke = colors.text
  const letter = deficiencyTypeNames[type].mark
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" accessible={false}>
      {type === 'protan' ? (
        <Circle cx={16} cy={16} r={14} stroke={stroke} strokeWidth={2} fill="none" />
      ) : null}
      {type === 'deutan' ? (
        <Rect
          x={2}
          y={2}
          width={28}
          height={28}
          rx={6}
          stroke={stroke}
          strokeWidth={2}
          fill="none"
        />
      ) : null}
      {type === 'tritan' ? (
        <Path
          d="M16 2.5 L30 29 H2 Z"
          stroke={stroke}
          strokeWidth={2}
          strokeLinejoin="round"
          fill="none"
        />
      ) : null}
      <SvgText
        x={16}
        y={type === 'tritan' ? 25 : 21}
        fontSize={type === 'tritan' ? 11 : 14}
        fontFamily={fonts.bold}
        fontWeight="700"
        fill={stroke}
        textAnchor="middle"
      >
        {letter}
      </SvgText>
    </Svg>
  )
}
