export interface QrMatrix {
  size: number
  version: number
  modules: boolean[][]
}

interface BlockSpec {
  version: number
  ec: number
  groups: Array<[count: number, data: number]>
  alignment: number[]
}

// Error correction level M. Versions 1-10 cover byte payloads up to 213 bytes.
const SPECS: BlockSpec[] = [
  {
    version: 1,
    ec: 10,
    groups: [
      [1, 16],
    ],
    alignment: [],
  },
  {
    version: 2,
    ec: 16,
    groups: [
      [1, 28],
    ],
    alignment: [6, 18],
  },
  {
    version: 3,
    ec: 26,
    groups: [
      [1, 44],
    ],
    alignment: [6, 22],
  },
  {
    version: 4,
    ec: 18,
    groups: [
      [2, 32],
    ],
    alignment: [6, 26],
  },
  {
    version: 5,
    ec: 24,
    groups: [
      [2, 43],
    ],
    alignment: [6, 30],
  },
  {
    version: 6,
    ec: 16,
    groups: [
      [4, 27],
    ],
    alignment: [6, 34],
  },
  {
    version: 7,
    ec: 18,
    groups: [
      [4, 31],
    ],
    alignment: [6, 22, 38],
  },
  {
    version: 8,
    ec: 22,
    groups: [
      [2, 38],
      [2, 39],
    ],
    alignment: [6, 24, 42],
  },
  {
    version: 9,
    ec: 22,
    groups: [
      [3, 36],
      [2, 37],
    ],
    alignment: [6, 26, 46],
  },
  {
    version: 10,
    ec: 26,
    groups: [
      [4, 43],
      [1, 44],
    ],
    alignment: [6, 28, 50],
  },
]

const ECC_M = 0
const EXP = new Uint8Array(512)
const LOG = new Uint8Array(256)
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x
  LOG[x] = i
  x <<= 1
  if (x & 0x100)
    x ^= 0x11D
}
for (let i = 255; i < 512; i++)
  EXP[i] = EXP[i - 255]

function gfMultiply(a: number, b: number) {
  if (a === 0 || b === 0)
    return 0
  return EXP[LOG[a] + LOG[b]]
}

function divisor(degree: number) {
  const result = new Uint8Array(degree)
  result[degree - 1] = 1
  let root = 1
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = gfMultiply(result[j], root)
      if (j + 1 < degree)
        result[j] ^= result[j + 1]
    }
    root = gfMultiply(root, 2)
  }
  return result
}

function remainder(data: number[], divisorPoly: Uint8Array) {
  const result = new Uint8Array(divisorPoly.length)
  for (const byte of data) {
    const factor = byte ^ result[0]
    result.copyWithin(0, 1)
    result[result.length - 1] = 0
    for (let i = 0; i < divisorPoly.length; i++)
      result[i] ^= gfMultiply(divisorPoly[i], factor)
  }
  return result
}

function bitLength(value: number) {
  let length = 0
  for (let v = value; v !== 0; v >>>= 1)
    length++
  return length
}

function getBit(value: number, index: number) {
  return ((value >>> index) & 1) !== 0
}

function formatBits(mask: number) {
  const data = (ECC_M << 3) | mask
  let rem = data << 10
  while (bitLength(rem) >= bitLength(0x537))
    rem ^= 0x537 << (bitLength(rem) - bitLength(0x537))
  return ((data << 10) | rem) ^ 0x5412
}

function versionBits(version: number) {
  let rem = version << 12
  while (bitLength(rem) >= bitLength(0x1F25))
    rem ^= 0x1F25 << (bitLength(rem) - bitLength(0x1F25))
  return (version << 12) | rem
}

function selectSpec(byteLength: number) {
  for (const spec of SPECS) {
    const dataCodewords = spec.groups.reduce((sum, [count, data]) => sum + count * data, 0)
    const countBits = spec.version < 10
      ? 8
      : 16
    const neededBits = 4 + countBits + byteLength * 8
    if (neededBits <= dataCodewords * 8)
      return spec
  }
  throw new RangeError('QR Code payload too long: maximum 213 bytes for versions 1-10')
}

function dataCodewords(bytes: Uint8Array, spec: BlockSpec) {
  const capacity = spec.groups.reduce((sum, [count, data]) => sum + count * data, 0)
  const bits: number[] = []
  function push(value: number, length: number) {
    for (let i = length - 1; i >= 0; i--)
      bits.push((value >>> i) & 1)
  }
  push(0b0100, 4)
  push(bytes.length, spec.version < 10
    ? 8
    : 16)
  for (const byte of bytes)
    push(byte, 8)
  const terminator = Math.min(4, capacity * 8 - bits.length)
  push(0, terminator)
  while (bits.length % 8)
    bits.push(0)
  const result: number[] = []
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0
    for (let j = 0; j < 8; j++)
      byte = (byte << 1) | bits[i + j]!
    result.push(byte)
  }
  let pad = 0xEC
  while (result.length < capacity) {
    result.push(pad)
    pad = pad === 0xEC
      ? 0x11
      : 0xEC
  }
  return result
}

function interleave(bytes: Uint8Array, spec: BlockSpec) {
  const allData = dataCodewords(bytes, spec)
  const dataBlocks: number[][] = []
  const ecBlocks: Uint8Array[] = []
  const ecDivisor = divisor(spec.ec)
  let offset = 0
  for (const [count, dataLength] of spec.groups) {
    for (let i = 0; i < count; i++) {
      const block = allData.slice(offset, offset + dataLength)
      offset += dataLength
      dataBlocks.push(block)
      ecBlocks.push(remainder(block, ecDivisor))
    }
  }
  const result: number[] = []
  const maxData = Math.max(...dataBlocks.map(block => block.length))
  for (let i = 0; i < maxData; i++) {
    for (const block of dataBlocks) {
      if (i < block.length)
        result.push(block[i]!)
    }
  }
  for (let i = 0; i < spec.ec; i++) {
    for (const block of ecBlocks)
      result.push(block[i]!)
  }
  return result
}

function maskFn(mask: number, row: number, col: number) {
  switch (mask) {
    case 0: return (row + col) % 2 === 0
    case 1: return row % 2 === 0
    case 2: return col % 3 === 0
    case 3: return (row + col) % 3 === 0
    case 4: return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0
    case 5: return ((row * col) % 2) + ((row * col) % 3) === 0
    case 6: return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0
    default: return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0
  }
}

function penalty(modules: boolean[][]) {
  const size = modules.length
  let score = 0
  const patternA = [
    true,
    false,
    true,
    true,
    true,
    false,
    true,
    false,
    false,
    false,
    false,
  ]
  const patternB = [
    false,
    false,
    false,
    false,
    true,
    false,
    true,
    true,
    true,
    false,
    true,
  ]

  function lineScore(line: boolean[]) {
    let value = 0
    let run = 1
    for (let i = 1; i < size; i++) {
      if (line[i] === line[i - 1]) {
        run++
      }
      else {
        if (run >= 5)
          value += 3 + (run - 5)
        run = 1
      }
    }
    if (run >= 5)
      value += 3 + (run - 5)
    for (let i = 0; i <= size - 11; i++) {
      let matchA = true
      let matchB = true
      for (let j = 0; j < 11; j++) {
        if (line[i + j] !== patternA[j])
          matchA = false
        if (line[i + j] !== patternB[j])
          matchB = false
      }
      if (matchA)
        value += 40
      if (matchB)
        value += 40
    }
    return value
  }

  for (let row = 0; row < size; row++) {
    score += lineScore(modules[row]!)
    score += lineScore(modules.map(line => line[row]!))
  }
  for (let row = 0; row < size - 1; row++) {
    for (let col = 0; col < size - 1; col++) {
      const value = modules[row]![col]
      if (modules[row]![col + 1] === value
        && modules[row + 1]![col] === value
        && modules[row + 1]![col + 1] === value) {
        score += 3
      }
    }
  }
  let dark = 0
  for (const row of modules) {
    for (const cell of row)
      dark += cell ? 1 : 0
  }
  const total = size * size
  score += Math.floor(Math.abs((dark * 100) / total - 50) / 5) * 10
  return score
}

export function encodeQr(value: string): QrMatrix {
  const bytes = new TextEncoder().encode(value)
  const spec = selectSpec(bytes.length)
  const codewordBytes = interleave(bytes, spec)
  const version = spec.version
  const size = version * 4 + 17
  const modules: boolean[][] = Array.from({ length: size }, () => Array.from({ length: size }).fill(false) as boolean[])
  const reserved: boolean[][] = Array.from({ length: size }, () => Array.from({ length: size }).fill(false) as boolean[])

  function setFunction(row: number, col: number, dark: boolean) {
    if (row < 0 || row >= size || col < 0 || col >= size)
      return
    modules[row]![col] = dark
    reserved[row]![col] = true
  }

  function drawFinder(top: number, left: number) {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const row = top + dr
        const col = left + dc
        if (row < 0 || row >= size || col < 0 || col >= size)
          continue
        const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6
        const dark = inside && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4))
        setFunction(row, col, dark)
      }
    }
  }

  drawFinder(0, 0)
  drawFinder(0, size - 7)
  drawFinder(size - 7, 0)

  if (spec.alignment.length) {
    const last = spec.alignment[spec.alignment.length - 1]!
    for (const row of spec.alignment) {
      for (const col of spec.alignment) {
        if ((row === 6 && col === 6) || (row === 6 && col === last) || (row === last && col === 6))
          continue
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++)
            setFunction(row + dr, col + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1)
        }
      }
    }
  }

  for (let i = 0; i < size; i++) {
    if (!reserved[6]![i])
      setFunction(6, i, i % 2 === 0)
    if (!reserved[i]![6])
      setFunction(i, 6, i % 2 === 0)
  }

  for (let i = 0; i <= 5; i++) {
    reserved[i]![8] = true
    reserved[8]![i] = true
  }
  reserved[7]![8] = true
  reserved[8]![7] = true
  reserved[8]![8] = true
  for (let i = 0; i < 8; i++)
    reserved[8]![size - 1 - i] = true
  for (let i = 0; i < 7; i++)
    reserved[size - 7 + i]![8] = true
  reserved[size - 8]![8] = true
  modules[size - 8]![8] = true

  if (version >= 7) {
    const bits = versionBits(version)
    for (let i = 0; i < 18; i++) {
      const a = size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      setFunction(b, a, getBit(bits, i))
      setFunction(a, b, getBit(bits, i))
    }
  }

  const dataBits: boolean[] = []
  for (const byte of codewordBytes) {
    for (let i = 7; i >= 0; i--)
      dataBits.push(getBit(byte, i))
  }
  const cells: Array<[number, number]> = []
  let upward = true
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6)
      col--
    for (let i = 0; i < size; i++) {
      const row = upward
        ? size - 1 - i
        : i
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc
        if (!reserved[row]![c])
          cells.push([row, c])
      }
    }
    upward = !upward
  }
  if (cells.length < dataBits.length)
    throw new RangeError('QR Code matrix does not fit the encoded payload')

  let bestPenalty = Number.POSITIVE_INFINITY
  let best: boolean[][] | null = null
  for (let mask = 0; mask < 8; mask++) {
    const candidate = modules.map(row => row.slice())
    cells.forEach(([row, col], index) => {
      const bit = index < dataBits.length
        ? dataBits[index]!
        : false
      candidate[row]![col] = bit !== maskFn(mask, row, col)
    })
    const bits = formatBits(mask)
    for (let i = 0; i <= 5; i++)
      candidate[i]![8] = getBit(bits, i)
    candidate[7]![8] = getBit(bits, 6)
    candidate[8]![8] = getBit(bits, 7)
    candidate[8]![7] = getBit(bits, 8)
    for (let i = 9; i < 15; i++)
      candidate[8]![14 - i] = getBit(bits, i)
    for (let i = 0; i < 8; i++)
      candidate[8]![size - 1 - i] = getBit(bits, i)
    for (let i = 8; i < 15; i++)
      candidate[size - 15 + i]![8] = getBit(bits, i)
    const score = penalty(candidate)
    if (score < bestPenalty) {
      bestPenalty = score
      best = candidate
    }
  }

  return { size, version, modules: best! }
}

export function qrPath(matrix: QrMatrix, margin: number) {
  let path = ''
  for (let row = 0; row < matrix.size; row++) {
    let start = -1
    for (let col = 0; col <= matrix.size; col++) {
      const dark = col < matrix.size && matrix.modules[row]![col]!
      if (dark && start < 0) {
        start = col
      }
      else if (!dark && start >= 0) {
        const length = col - start
        path += `M${start + margin} ${row + margin}h${length}v1h-${length}z`
        start = -1
      }
    }
  }
  return path
}

export const QR_MAX_BYTES = 213
export const QR_VERSION_MAX = 10
