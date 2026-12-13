import { Card, ColorSwatch, Group, Text, Title } from '@mantine/core'
import { THEME } from '@/shared/constants'
import { CheckIcon } from '@/shared/icons'
import type { ThemeColor } from '@/shared/theme/theme-colors'

interface Props {
  colors: readonly ThemeColor[]
  selected: ThemeColor
  onSelect: (color: ThemeColor) => void
}

export function ThemeColorPicker({ colors, selected, onSelect }: Props) {
  return (
    <Card withBorder padding="lg">
      <Title order={3}>{THEME.title}</Title>
      <Text c="dimmed" size="sm" mb="md">
        {THEME.description}
      </Text>
      <Group gap="sm">
        {colors.map((color) => (
          <ColorSwatch
            key={color}
            component="button"
            type="button"
            color={`var(--mantine-color-${color}-6)`}
            aria-label={THEME.colorLabel(color)}
            aria-pressed={color === selected}
            onClick={() => onSelect(color)}
            style={{ cursor: 'pointer', color: '#fff' }}
          >
            {color === selected && <CheckIcon size={14} />}
          </ColorSwatch>
        ))}
      </Group>
    </Card>
  )
}
