import { useMutation } from '@tanstack/react-query'
import * as Clipboard from 'expo-clipboard'
import * as Speech from 'expo-speech'
import {
  Camera,
  Check,
  Copy,
  Eye,
  Image as ImageIcon,
  Share2,
  Sparkles,
  Volume2,
} from 'lucide-react-native'
import { useState } from 'react'
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { ColorChip } from '@/components/ui/color-chip'
import { Notice } from '@/components/ui/notice'
import { SwitchRow } from '@/components/ui/switch-row'
import { TextLink } from '@/components/ui/text-link'
import { CorrectedImage } from '@/features/correction/components/corrected-image'
import { useCorrectionMatrix } from '@/features/correction/hooks/use-correction-matrix'
import { correctedImageService } from '@/features/correction/services/corrected-image-service'
import { EmptyPhotoFrame } from '@/features/identification/components/empty-photo-frame'
import { ExplorePad } from '@/features/identification/components/explore-pad'
import { useColorSampler } from '@/features/identification/hooks/use-color-sampler'
import { usePreferencesStore } from '@/features/preferences/stores/use-preferences-store'
import { useTheme } from '@/hooks/use-theme'
import type { TabScreenProps } from '@/router/route-types'
import { border, radius, space } from '@/shared/constants/theme-tokens'

const spellHex = (hex: string) => hex.replace('#', '').split('').join(' ')

export function IdentifyPage({ navigation }: TabScreenProps<'identify'>) {
  const { colors } = useTheme()
  const matrix = useCorrectionMatrix()
  const speakOnIdentify = usePreferencesStore((state) => state.speakOnIdentify)
  const setSpeakOnIdentify = usePreferencesStore((state) => state.setSpeakOnIdentify)
  const [frameWidth, setFrameWidth] = useState(0)
  const [exploreMode, setExploreMode] = useState(false)
  const [copiedHex, setCopiedHex] = useState<string | null>(null)
  const [showOriginal, setShowOriginal] = useState(false)
  const sampler = useColorSampler(frameWidth)
  const { image, frameSize, color } = sampler

  const shareCorrected = useMutation({
    mutationFn: async () => {
      if (image && matrix) await correctedImageService.share(image, matrix)
    },
  })

  const toggleOriginal = () => {
    const next = !showOriginal
    setShowOriginal(next)
    AccessibilityInfo.announceForAccessibility(
      next ? 'Mostrando a foto original.' : 'Mostrando a foto corrigida.',
    )
  }

  const toggleExploreMode = (value: boolean) => {
    setExploreMode(value)
    if (value) sampler.exploreCurrentCell()
  }

  const speakColor = () => {
    if (!color) return
    Speech.stop()
    Speech.speak(`${color.name}. ${color.description}. Código ${spellHex(color.hex)}`, {
      language: 'pt-BR',
    })
  }

  const copyColor = async () => {
    if (!color) return
    await Clipboard.setStringAsync(`${color.name} ${color.hex}`)
    setCopiedHex(color.hex)
    AccessibilityInfo.announceForAccessibility(`${color.name} copiado`)
  }

  const copied = color !== null && copiedHex === color.hex

  return (
    <Screen
      header={
        <ScreenHeader
          onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
          title="Identificar cor"
          right={
            image ? (
              <TextLink label="Trocar foto" onPress={() => void sampler.pickImage('gallery')} />
            ) : null
          }
        />
      }
    >
      <View onLayout={(event) => setFrameWidth(event.nativeEvent.layout.width)}>
        {image && frameSize ? (
          <Pressable
            onPress={
              exploreMode
                ? undefined
                : (event) =>
                    sampler.identifyAtView({
                      x: event.nativeEvent.locationX,
                      y: event.nativeEvent.locationY,
                    })
            }
            accessibilityRole="imagebutton"
            accessibilityLabel={
              exploreMode
                ? 'Foto. Use as setas abaixo para explorar.'
                : 'Foto. Toque em um ponto para saber a cor. Com leitor de tela, ative o modo explorar por pontos.'
            }
            style={[
              styles.photo,
              { borderColor: colors.outline, width: frameSize.width, height: frameSize.height },
            ]}
          >
            <CorrectedImage
              image={image}
              size={frameSize}
              matrix={showOriginal ? null : matrix}
              marker={sampler.marker}
            />
          </Pressable>
        ) : (
          <EmptyPhotoFrame loading={sampler.loading} />
        )}
      </View>

      {image ? (
        <>
          <AppText variant="meta" tone="text2">
            {exploreMode
              ? 'Use as setas para mover o marcador.'
              : 'Toque em qualquer ponto da foto.'}
            {matrix
              ? showOriginal
                ? ' Você está vendo a foto original, sem a correção.'
                : ' A foto aparece com a sua correção; o nome se refere à cor original.'
              : ''}
          </AppText>
          {matrix ? (
            <View style={styles.compare}>
              <Button
                compact
                variant="secondary"
                label={showOriginal ? 'Ver corrigida' : 'Ver original'}
                icon={showOriginal ? Sparkles : Eye}
                accessibilityHint="Alterna entre a foto original e a foto com a sua correção"
                onPress={toggleOriginal}
                testID="toggle-original"
              />
              <Button
                compact
                variant="secondary"
                label="Compartilhar corrigida"
                icon={Share2}
                loading={shareCorrected.isPending}
                accessibilityHint="Gera uma cópia da foto com a sua correção e abre o compartilhamento"
                onPress={() => shareCorrected.mutate()}
                testID="share-corrected"
              />
            </View>
          ) : null}
          {shareCorrected.isError ? (
            <Notice kind="error" live>
              não foi possível compartilhar a imagem corrigida.
            </Notice>
          ) : null}
          <SwitchRow
            label="Explorar por pontos"
            description="Alternativa ao toque direto"
            value={exploreMode}
            onValueChange={toggleExploreMode}
          />
          {exploreMode ? <ExplorePad onMove={sampler.move} /> : null}
        </>
      ) : null}

      {color ? (
        <ColorChip
          name={color.name}
          description={color.description}
          hex={color.hex}
          rgb={color.rgb}
        >
          <Button
            compact
            variant="secondary"
            label="Ouvir nome"
            icon={Volume2}
            accessibilityHint={`Fala ${color.name}`}
            onPress={speakColor}
          />
          <Button
            compact
            variant="secondary"
            label={copied ? 'Copiado' : 'Copiar'}
            icon={copied ? Check : Copy}
            accessibilityHint="Copia o nome e o código HEX"
            onPress={() => void copyColor()}
          />
        </ColorChip>
      ) : null}

      {sampler.error ? (
        <Notice kind="error" live>
          {sampler.error}
        </Notice>
      ) : null}

      <View style={styles.actions}>
        <Button
          label="Tirar foto"
          icon={Camera}
          variant={image ? 'secondary' : 'primary'}
          onPress={() => void sampler.pickImage('camera')}
        />
        <Button
          label="Escolher da galeria"
          icon={ImageIcon}
          variant="secondary"
          onPress={() => void sampler.pickImage('gallery')}
        />
      </View>
      <SwitchRow
        label="Ler o nome em voz alta"
        description="Ao identificar"
        value={speakOnIdentify}
        onValueChange={setSpeakOnIdentify}
      />
      <Notice kind="info">luz natural e sem sombra forte dão resultados mais precisos.</Notice>
    </Screen>
  )
}

const styles = StyleSheet.create({
  photo: {
    borderWidth: border.hairline,
    borderRadius: radius.photo,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  compare: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  actions: {
    gap: space.sm,
  },
})
