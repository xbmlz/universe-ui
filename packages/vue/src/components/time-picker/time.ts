export interface TimeParts {
  hours: number
  minutes: number
  seconds: number
}

export const TIME_FORMAT = 'HH:mm'
export const TIME_SECONDS_FORMAT = 'HH:mm:ss'

export function parseTimeInput(value: string): TimeParts | null {
  const text = value.trim()
  if (!text)
    return null

  const match = text.match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?(?:\s*([ap]m))?$/i)
  if (!match)
    return null

  let hours = Number(match[1])
  const minutes = Number(match[2])
  const seconds = match[3] == null
    ? 0
    : Number(match[3])
  const meridiem = match[4]?.toLowerCase()

  if (meridiem) {
    if (hours < 1 || hours > 12)
      return null
    if (meridiem === 'pm' && hours !== 12)
      hours += 12
    if (meridiem === 'am' && hours === 12)
      hours = 0
  }

  if (hours > 23 || minutes > 59 || seconds > 59)
    return null

  return { hours, minutes, seconds }
}

export function formatTimeParts(parts: TimeParts, format = TIME_FORMAT, use12Hours = false): string {
  const hour = parts.hours % 24
  const minute = parts.minutes
  const second = parts.seconds

  if (use12Hours) {
    const meridiem = hour < 12
      ? 'AM'
      : 'PM'
    const displayHour = hour % 12 === 0
      ? 12
      : hour % 12
    const base = format.includes('s')
      ? `${String(displayHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
      : `${String(displayHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
    return `${base} ${meridiem}`
  }

  const base = format.includes('s')
    ? `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
    : `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  return base
}

export function timeMinutes(parts: TimeParts): number {
  return parts.hours * 60 + parts.minutes
}

export function minutesToParts(minutes: number, seconds = 0): TimeParts {
  const normalized = ((minutes % 1440) + 1440) % 1440
  return {
    hours: Math.floor(normalized / 60),
    minutes: normalized % 60,
    seconds,
  }
}

export function timePartsKey(parts: TimeParts): string {
  return `${String(parts.hours).padStart(2, '0')}:${String(parts.minutes).padStart(2, '0')}:${String(parts.seconds).padStart(2, '0')}`
}

export function timePartOptions(total: number, step: number, selected: number): number[] {
  const safeStep = Math.max(1, step)
  const values: number[] = []
  for (let value = 0; value < total; value += safeStep) {
    values.push(value)
  }
  if (selected >= 0 && selected < total && !values.includes(selected))
    values.push(selected)
  return values
}
