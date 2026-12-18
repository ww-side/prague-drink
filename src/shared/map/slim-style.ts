import type { TransformStyleFunction } from 'maplibre-gl'

// Keeps a vector style light on mobile data: every label in one font (fewer glyph files, which
// index.html preloads) and no icon sprite (only shields and city dots use it).
export function slimStyle(font: string): TransformStyleFunction {
  return (_previous, next) => {
    const style = { ...next, layers: [] as typeof next.layers }
    delete style.sprite
    for (const layer of next.layers) {
      if (layer.type !== 'symbol') style.layers.push(layer)
      else if (!layer.layout?.['icon-image']) style.layers.push({ ...layer, layout: { ...layer.layout, 'text-font': [font] } })
    }
    return style
  }
}
