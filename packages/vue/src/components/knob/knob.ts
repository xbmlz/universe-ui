export const KNOB_START_ANGLE = 135
export const KNOB_SWEEP = 270

export function clampKnobValue(value: number, min: number, max: number) {
  const lower = Math.min(min, max)
  const upper = Math.max(min, max)
  const finite = Number.isFinite(value)
    ? value
    : lower
  return Math.min(upper, Math.max(lower, finite))
}

export function quantizeKnobValue(value: number, min: number, max: number, step: number) {
  const lower = Math.min(min, max)
  const upper = Math.max(min, max)
  const safeStep = Math.abs(step) > 0
    ? Math.abs(step)
    : 1
  const clamped = clampKnobValue(value, lower, upper)
  const steps = Math.round((clamped - lower) / safeStep)
  const quantized = lower + steps * safeStep
  const rounded = Math.round(quantized * 1e6) / 1e6
  return clampKnobValue(rounded, lower, upper)
}

function knobPoint(angle: number, radius: number, center: number) {
  const radians = angle * Math.PI / 180
  return {
    x: Math.round((center + radius * Math.cos(radians)) * 100) / 100,
    y: Math.round((center + radius * Math.sin(radians)) * 100) / 100,
  }
}

export function knobThumbPoint(fraction: number, radius = 40, center = 50) {
  const clamped = Math.min(1, Math.max(0, fraction))
  return knobPoint(KNOB_START_ANGLE + KNOB_SWEEP * clamped, radius, center)
}

export function knobArcPath(fraction: number, radius = 40, center = 50) {
  const clamped = Math.min(1, Math.max(0, fraction))
  if (clamped <= 0)
    return ''
  const start = KNOB_START_ANGLE
  const end = KNOB_START_ANGLE + KNOB_SWEEP * clamped
  const from = knobPoint(start, radius, center)
  const to = knobPoint(end, radius, center)
  const largeArc = end - start > 180
    ? 1
    : 0
  return `M ${from.x} ${from.y} A ${radius} ${radius} 0 ${largeArc} 1 ${to.x} ${to.y}`
}
