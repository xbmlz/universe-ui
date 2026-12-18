export type ControlSize = 'sm' | 'md' | 'lg'

export type ComponentSize = ControlSize | 'xs' | 'xl'

export type SizeInput = ComponentSize | 'small' | 'medium' | 'middle' | 'default' | 'large'

export type Density = 'compact' | 'default'

export type DensityInput = Density | 'normal' | 'small'

export type ComponentName
  = | 'Avatar'
    | 'Badge'
    | 'Button'
    | 'ButtonGroup'
    | 'Cascader'
    | 'ColorPicker'
    | 'DatePicker'
    | 'Dialog'
    | 'Drawer'
    | 'Empty'
    | 'Form'
    | 'FormItem'
    | 'Input'
    | 'InputArea'
    | 'InputChars'
    | 'InputGroup'
    | 'InputNumber'
    | 'Pagination'
    | 'Popover'
    | 'RadioGroup'
    | 'Select'
    | 'Spin'
    | 'Stepper'
    | 'Switch'
    | 'Tabs'
    | 'Tag'
    | 'TimePicker'
    | 'TreeSelect'
    | 'Upload'

export interface ComponentDefaults {
  size?: ComponentSize | number
  density?: Density
}

export type ComponentConfig = Partial<Record<ComponentName, ComponentDefaults>>

export interface AppConfig {
  size?: ControlSize
  density?: Density
  locale?: LocaleInput
  components?: ComponentConfig
}

export interface ResolvedAppConfig {
  size?: ControlSize
  density?: Density
  locale: LocaleMessages
  components?: ComponentConfig
}

export type LocaleCode = string

export type LocaleInput = LocaleCode | LocaleMessages

export interface LocaleMessages {
  name: string
  common: {
    close: string
    clear: string
    remove: string
    search: string
    loading: string
    ok: string
    cancel: string
    previous: string
    next: string
    more: string
    expand: string
    collapse: string
    increase: string
    decrease: string
    moreActions: string
  }
  input: {
    clear: string
  }
  inputNumber: {
    invalid: string
  }
  inputChars: {
    digit: (index: number) => string
  }
  select: {
    placeholder: string
    empty: string
    noResults: string
    remove: (label: string) => string
  }
  pagination: {
    label: string
    total: (total: number) => string
    perPage: (size: number) => string
    previous: string
    next: string
    nextPages: (count: number) => string
    previousPages: (count: number) => string
    goTo: string
    page: string
  }
  tag: {
    remove: string
  }
  tabs: {
    close: string
    scrollLeft: string
    scrollRight: string
    more: string
    add: string
  }
  upload: {
    placeholder: string
    button: string
    empty: string
    limitReached: string
    networkError: string
    remove: (name: string) => string
  }
  breadcrumb: {
    label: string
    showHidden: string
  }
  collapse: {
    expand: string
    collapse: string
  }
  colorPicker: {
    placeholder: string
    hue: string
    hex: string
    clear: string
    recent: string
    recentlyUsed: (swatch: string) => string
    customColor: string
  }
  imageViewer: {
    label: string
    noImage: string
    zoomOut: string
    zoomIn: string
    actualSize: string
    fit: string
    rotate: string
    download: string
  }
  slider: {
    minimum: string
    maximum: string
    value: string
  }
  navigationMenu: {
    label: string
    more: string
    showMore: string
    showLess: string
    expandSidebar: string
    collapseSidebar: string
  }
  progress: {
    label: string
  }
  spin: {
    label: string
  }
  anchor: {
    loading: string
    failure: string
    retry: string
  }
  timeline: {
    collapse: string
    loading: string
    collapsed: (count: number) => string
    count: (count: number) => string
  }
  rate: {
    label: string
    empty: string
    star: (index: number) => string
    texts: string[]
  }
  transfer: {
    search: string
    clear: string
    allOptions: string
    selected: string
    noData: string
    noSelection: string
    remove: (label: string) => string
  }
  avatar: {
    more: (count: number) => string
  }
  datePicker: {
    placeholder: string
    startPlaceholder: string
    endPlaceholder: string
    today: string
    done: string
    month: string
    year: string
    previousMonth: string
    nextMonth: string
    previousYear: string
    nextYear: string
  }
  timePicker: {
    placeholder: string
    now: string
    hour: string
    minute: string
    second: string
    hourShort: string
    minuteShort: string
    secondShort: string
    am: string
    pm: string
  }
  scrollTop: {
    label: string
  }
  qrCode: {
    label: string
  }
  passwordIndicator: {
    label: string
    empty: string
    levels: string[]
  }
}
