import { describe, expect, it } from 'vitest'
import { encodeQr, QR_MAX_BYTES, QR_VERSION_MAX, qrPath } from './qr'

describe('qr encoder', () => {
  it('selects the smallest version that fits the payload', () => {
    expect(encodeQr('HELLO').version).toBe(1)
    expect(encodeQr('A'.repeat(15)).version).toBe(2)
    expect(encodeQr('A'.repeat(QR_MAX_BYTES)).version).toBe(QR_VERSION_MAX)
    expect(() => encodeQr('A'.repeat(QR_MAX_BYTES + 1))).toThrow(RangeError)
  })

  it('renders finder, timing and fixed dark modules', () => {
    const matrix = encodeQr('https://example.com')
    const { size, modules } = matrix
    expect(size).toBe(matrix.version * 4 + 17)
    expect(modules[0]![0]).toBe(true)
    expect(modules[0]![6]).toBe(true)
    expect(modules[1]![1]).toBe(false)
    expect(modules[2]![2]).toBe(true)
    expect(modules[3]![3]).toBe(true)
    expect(modules[0]![size - 1]).toBe(true)
    expect(modules[size - 1]![0]).toBe(true)
    expect(modules[6]![8]).toBe(true)
    expect(modules[6]![9]).toBe(false)
    expect(modules[size - 8]![8]).toBe(true)
  })

  it('builds a compact path with a quiet zone', () => {
    const matrix = encodeQr('HELLO')
    const path = qrPath(matrix, 4)
    expect(path.startsWith('M')).toBe(true)
    expect(path).toContain('v1h-')
    expect(path).toContain('8 4')
  })
})
