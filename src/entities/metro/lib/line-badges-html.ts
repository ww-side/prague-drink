import { METRO_LINE_COLOR } from '../model/lines'

export const lineBadgesHtml = (lines: string) =>
  [...lines].map((l) => `<b class="metro-line" style="background:${METRO_LINE_COLOR[l]}">${l}</b>`).join('')
