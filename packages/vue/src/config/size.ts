import type {
  ComponentName,
  ComponentSize,
  ControlSize,
  Density,
  DensityInput,
  SizeInput,
} from './types'

export const SIZE_ORDER = ['xs', 'sm', 'md', 'lg', 'xl'] as const satisfies readonly ComponentSize[]
export const CONTROL_SIZES = ['sm', 'md', 'lg'] as const satisfies readonly ControlSize[]

const SIZE_ALIASES: Record<string, ComponentSize> = {
  default: 'md',
  medium: 'md',
  middle: 'md',
  small: 'sm',
  large: 'lg',
}

const DENSITY_ALIASES: Record<string, Density> = {
  compact: 'compact',
  default: 'default',
  normal: 'default',
  small: 'compact',
}

export const SIZE_SUPPORT = {
  Avatar: SIZE_ORDER,
  Badge: CONTROL_SIZES,
  Button: SIZE_ORDER,
  ButtonGroup: SIZE_ORDER,
  Cascader: CONTROL_SIZES,
  ColorPicker: CONTROL_SIZES,
  DatePicker: CONTROL_SIZES,
  Dialog: ['sm', 'md', 'lg', 'xl'] as const,
  Drawer: CONTROL_SIZES,
  Empty: CONTROL_SIZES,
  Form: CONTROL_SIZES,
  FormItem: CONTROL_SIZES,
  Input: CONTROL_SIZES,
  InputArea: CONTROL_SIZES,
  InputChars: CONTROL_SIZES,
  InputGroup: CONTROL_SIZES,
  InputNumber: CONTROL_SIZES,
  Pagination: ['sm', 'md'] as const,
  Popover: ['sm', 'lg'] as const,
  RadioGroup: CONTROL_SIZES,
  Select: CONTROL_SIZES,
  Spin: ['md', 'lg'] as const,
  Stepper: CONTROL_SIZES,
  Switch: ['sm', 'md'] as const,
  Tabs: CONTROL_SIZES,
  Tag: ['xs', 'sm', 'md', 'lg'] as const,
  TimePicker: CONTROL_SIZES,
  TreeSelect: CONTROL_SIZES,
  Upload: CONTROL_SIZES,
} satisfies Record<ComponentName, readonly ComponentSize[]>

export function normalizeSize(value: SizeInput | number | undefined): ComponentSize | undefined {
  if (typeof value !== 'string')
    return undefined
  if (SIZE_ORDER.includes(value as ComponentSize))
    return value as ComponentSize
  return SIZE_ALIASES[value]
}

export function normalizeDensity(value: DensityInput | undefined): Density | undefined {
  if (typeof value !== 'string')
    return undefined
  return DENSITY_ALIASES[value]
}

export function clampSize(value: ComponentSize, supported: readonly ComponentSize[]): ComponentSize {
  if (supported.includes(value) || !supported.length)
    return value

  const targetIndex = SIZE_ORDER.indexOf(value)
  let closest = supported[0]
  let closestDistance = Number.POSITIVE_INFINITY

  for (const candidate of supported) {
    const distance = Math.abs(SIZE_ORDER.indexOf(candidate) - targetIndex)
    if (distance < closestDistance) {
      closest = candidate
      closestDistance = distance
    }
  }

  return closest
}

export interface ResolveComponentSizeOptions {
  component: ComponentName
  local?: SizeInput
  context?: SizeInput
  config?: {
    size?: ControlSize
    components?: Partial<Record<ComponentName, { size?: ComponentSize | number }>>
  }
  fallback?: ComponentSize
  supported?: readonly ComponentSize[]
  allowGlobal?: boolean
}

export function resolveComponentSize(options: ResolveComponentSizeOptions): ComponentSize {
  const supported = options.supported ?? SIZE_SUPPORT[options.component]
  const fallback = options.fallback ?? 'md'
  const candidates = [
    options.local,
    options.context,
    options.config?.components?.[options.component]?.size,
    options.allowGlobal === false
      ? undefined
      : options.config?.size,
  ]

  for (const candidate of candidates) {
    const normalized = normalizeSize(candidate)
    if (normalized)
      return clampSize(normalized, supported)
  }

  return clampSize(fallback, supported)
}

export interface ResolveComponentDensityOptions {
  component: ComponentName
  local?: DensityInput
  context?: DensityInput
  config?: {
    density?: Density
    components?: Partial<Record<ComponentName, { density?: Density }>>
  }
  fallback?: Density
  allowGlobal?: boolean
}

export function resolveComponentDensity(options: ResolveComponentDensityOptions): Density {
  const fallback = options.fallback ?? 'default'
  const candidates = [
    options.local,
    options.context,
    options.config?.components?.[options.component]?.density,
    options.allowGlobal === false
      ? undefined
      : options.config?.density,
  ]

  for (const candidate of candidates) {
    const normalized = normalizeDensity(candidate)
    if (normalized)
      return normalized
  }

  return fallback
}
