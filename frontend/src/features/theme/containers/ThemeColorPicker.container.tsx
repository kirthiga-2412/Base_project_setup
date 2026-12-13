import { THEME_COLORS, type ThemeColor } from '@/shared/theme/theme-colors'
import { useThemeColor } from '@/shared/theme/useThemeColor'
import { ThemeColorPicker } from '../components/ThemeColorPicker.component'

export function ThemeColorPickerContainer() {
  const { color, setColor } = useThemeColor()

  const handleSelect = (next: ThemeColor) => setColor(next)

  return <ThemeColorPicker colors={THEME_COLORS} selected={color} onSelect={handleSelect} />
}
