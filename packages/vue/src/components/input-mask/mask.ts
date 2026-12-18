const DIGIT = /^\d$/
const LETTER = /^[a-z]$/i
const ALPHANUMERIC = /^[a-z0-9]$/i

function isToken(token: string) {
  return token === '#' || token === 'A' || token === '*'
}

function accepts(token: string, char: string) {
  if (token === '#')
    return DIGIT.test(char)
  if (token === 'A')
    return LETTER.test(char)
  if (token === '*')
    return ALPHANUMERIC.test(char)
  return false
}

/** Applies a positional mask. `#` digits, `A` letters, `*` alphanumeric, all other chars are literals. */
export function applyMask(value: string, mask: string) {
  if (!mask)
    return value
  let result = ''
  let maskIndex = 0
  for (const char of value) {
    if (maskIndex >= mask.length)
      break
    let tokenIndex = maskIndex
    while (tokenIndex < mask.length && !isToken(mask[tokenIndex]!))
      tokenIndex++
    if (tokenIndex >= mask.length)
      break
    if (accepts(mask[tokenIndex]!, char)) {
      while (maskIndex < tokenIndex) {
        result += mask[maskIndex]!
        maskIndex++
      }
      result += char
      maskIndex++
      continue
    }
    if (!isToken(mask[maskIndex]!) && mask[maskIndex] === char) {
      while (maskIndex < mask.length && !isToken(mask[maskIndex]!)) {
        result += mask[maskIndex]!
        maskIndex++
      }
    }
  }
  return result
}
