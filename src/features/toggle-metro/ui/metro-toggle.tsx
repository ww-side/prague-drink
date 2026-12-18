import { LineBadges } from '@entities/metro'
import { Checkbox } from '@shared/ui'

export function MetroToggle({ checked, onChange }: { checked: boolean; onChange: (on: boolean) => void }) {
  return <Checkbox label="Show metro stations" checked={checked} onCheckedChange={onChange} trailing={<LineBadges />} />
}
