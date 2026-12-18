type IconCircleProps = { svg: string; background: string; color: string; ring: string }

export function IconCircle({ svg, background, color, ring }: IconCircleProps) {
  return (
    <span
      className="grid size-[18px] shrink-0 place-items-center rounded-full"
      style={{ background, color, boxShadow: `inset 0 0 0 1.5px ${ring}` }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
