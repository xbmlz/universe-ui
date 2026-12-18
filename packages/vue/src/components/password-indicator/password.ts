export interface PasswordStrengthChecks {
  length: boolean
  lowercase: boolean
  uppercase: boolean
  digit: boolean
  symbol: boolean
}

export interface PasswordStrength {
  score: number
  checks: PasswordStrengthChecks
}

export function evaluatePasswordStrength(value: string, minLength = 8): PasswordStrength {
  const checks: PasswordStrengthChecks = {
    length: value.length >= minLength,
    lowercase: /[a-z]/.test(value),
    uppercase: /[A-Z]/.test(value),
    digit: /\d/.test(value),
    symbol: /[^A-Z0-9\s]/i.test(value),
  }
  const passed = Object.values(checks).filter(Boolean).length
  const score = value
    ? Math.min(4, Math.max(0, passed - 1))
    : 0
  return { score, checks }
}
