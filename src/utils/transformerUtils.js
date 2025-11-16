export const DEFAULT_GLOBAL_PATTERN = '[\\w.-]+'

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&')
// stolen from: https://github.com/unocss/unocss/blob/main/packages-engine/core/src/utils/escape.ts
export function escapeSelector(str) {
  const length = str.length
  let index = -1
  let codeUnit
  let result = ''
  const firstCodeUnit = str.charCodeAt(0)
  while (++index < length) {
    codeUnit = str.charCodeAt(index)
    // Note: there's no need to special-case astral symbols, surrogate
    // pairs, or lone surrogates.

    // If the character is NULL (U+0000), then the REPLACEMENT CHARACTER
    // (U+FFFD).
    if (codeUnit === 0x0000) {
      result += '\uFFFD'
      continue
    }

    // Percentage
    if (codeUnit === 37) {
      result += '\\%'
      continue
    }

    // Comma
    if (codeUnit === 44) {
      result += '\\,'
      continue
    }

    if (
      // If the character is in the range [\1-\1F] (U+0001 to U+001F) or is
      // U+007F, […]
      (codeUnit >= 0x0001 && codeUnit <= 0x001f) ||
      codeUnit === 0x007f ||
      // If the character is the first character and is in the range [0-9]
      // (U+0030 to U+0039), […]
      (index === 0 && codeUnit >= 0x0030 && codeUnit <= 0x0039) ||
      // If the character is the second character and is in the range [0-9]
      // (U+0030 to U+0039) and the first character is a `-` (U+002D), […]
      (index === 1 && codeUnit >= 0x0030 && codeUnit <= 0x0039 && firstCodeUnit === 0x002d)
    ) {
      // https://drafts.csswg.org/cssom/#escape-a-character-as-code-point
      result += `\\${codeUnit.toString(16)} `
      continue
    }

    if (
      // If the character is the first character and is a `-` (U+002D), and
      // there is no second character, […]
      index === 0 &&
      length === 1 &&
      codeUnit === 0x002d
    ) {
      result += `\\${str.charAt(index)}`
      continue
    }

    // If the character is not handled by one of the above rules and is
    // greater than or equal to U+0080, is `-` (U+002D) or `_` (U+005F), or
    // is in one of the ranges [0-9] (U+0030 to U+0039), [A-Z] (U+0041 to
    // U+005A), or [a-z] (U+0061 to U+007A), […]
    if (
      codeUnit >= 0x0080 ||
      codeUnit === 0x002d ||
      codeUnit === 0x005f ||
      (codeUnit >= 0x0030 && codeUnit <= 0x0039) ||
      (codeUnit >= 0x0041 && codeUnit <= 0x005a) ||
      (codeUnit >= 0x0061 && codeUnit <= 0x007a)
    ) {
      // the character itself
      result += str.charAt(index)
      continue
    }

    // Otherwise, the escaped character.
    // https://drafts.csswg.org/cssom/#escape-a-character
    result += `\\${str.charAt(index)}`
  }
  return result
}

export function createMatcher(variant, utility, value) {
  const normalize = (input) => {
    const flat = Array.isArray(input) ? input.flat(Infinity) : [input]
    return flat.filter(Boolean).join('|') || DEFAULT_GLOBAL_PATTERN
  }

  return new RegExp(
    `^(?:(?<variant>${normalize(variant)}):)?(?<utility>${normalize(
      utility
    )})(?:-(?<value>${normalize(value)}?))?$`
  )
}

/**
 * Helper function to sanitize or remove duplication from -
 * input class names for the Renderer and TenoxUI.process
 */
export const sanitize = (classNames) => [
  ...new Set(Array.isArray(classNames) ? classNames : classNames.split(/\s+/))
]

/**
 * Check if the utility has important mark
 */
export const isImportant = (className) => className.startsWith('!') || className.endsWith('!')

/**
 * Transform css properties into kebab-type
 */
export function toKebabCase(str) {
  if (/^(webkit|moz|ms|o)[A-Z]/.test(str)) {
    const match = str.match(/^(webkit|moz|ms|o)/)
    if (match) {
      const prefix = match[0]
      return `-${prefix}${str
        .slice(prefix.length)
        .replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`
    }
  }

  return str.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
}

/**
 * Helper function to add tabs or spaces into string blocks
 */
export function addTabs(str, size = 2) {
  const spaces = ' '.repeat(size)
  return str
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => `${spaces}${line}`)
    .join('\n')
}

/**
 * Helper to check if css property or variable
 */
export function transformProps(prop = '') {
  return prop.startsWith('--') ? prop : toKebabCase(prop)
}

/**
 * Helper for generating rules from variables
 */
export function generateCSSRule(property, value, isImportant, localIsImportant) {
  const important = localIsImportant || isImportant ? ' !important' : ''

  if (Array.isArray(property)) {
    return property
      .map((prop) =>
        typeof prop === 'string' ? `${transformProps(prop)}: ${value}${important}` : null
      )
      .join('; ')
  }

  return typeof property === 'string' ? `${transformProps(property)}: ${value}${important}` : null
}

/**
 * Helper function for processing string rules
 */
export function processStringRules(rules, isImportant = false) {
  if (!isImportant) return rules
  const cleanRules = rules.trim().endsWith(';') ? rules.trim().slice(0, -1) : rules.trim()
  const withoutImportant = cleanRules.replaceAll(' !important', '')
  let result = ''
  let i = 0
  let depth = 0
  let currentProp = ''

  while (i < withoutImportant.length) {
    const char = withoutImportant[i]

    if (char === '{') {
      result += currentProp + char + ' '
      currentProp = ''
      depth++
    } else if (char === '}') {
      if (currentProp.trim() && currentProp.includes(':')) {
        result += currentProp.trim() + ' !important '
      } else {
        result += currentProp.trim() + ' '
      }
      result += char
      currentProp = ''
      depth--
    } else if (char === ';') {
      if (currentProp.trim() && currentProp.includes(':')) {
        result += currentProp.trim() + ' !important' + char + ' '
      } else {
        result += currentProp + char
      }
      currentProp = ''
    } else {
      currentProp += char
    }

    i++
  }

  if (currentProp.trim()) {
    if (currentProp.includes(':')) {
      result += currentProp.trim() + ' !important'
    } else {
      result += currentProp
    }
  }

  return result.trim().replace(/\s+/g, ' ')
}

/**
 * Helper function for processing object rules
 */
export function processObjectRules(rules, isImportant = false) {
  return Object.entries(rules)
    .map(([property, value]) => {
      const pureProps = property.startsWith('props:') ? property.slice(6) : property
      const props = pureProps.includes(',') ? pureProps.split(',').map((x) => x.trim()) : pureProps

      const [val, localImportant] = Array.isArray(value) ? value : [value]

      return generateCSSRule(props, val, isImportant, localImportant)
    })
    .join('; ')
}

/**
 * Helper function for processing array rules
 */
export function processArrayRules(rules, isImportant) {
  return removeColonFromBracket(
    rules
      .map((rule) => {
        if (!rule) return ''

        if (Array.isArray(rule)) {
          return generateCSSRule(rule[0], rule[1], isImportant, rule[2])
        }

        if (typeof rule === 'object') {
          return 'property' in rule
            ? generateCSSRule(rule.property, rule.value, isImportant, rule.isImportant)
            : processObjectRules(rule, isImportant)
        }

        if (typeof rule === 'string' && rule.includes(':')) {
          return processStringRules(rule, isImportant)
        }

        return String(rule)
      })
      .filter(Boolean)
      .join('; ')
  )
}

/**
 * Helper function to generate selector
 */
export function generateSelector(className, originalClassName, isClassName = true) {
  if (typeof className === 'string') {
    return (isClassName ? '.' : '') + escapeSelector(className)
  }

  const { raw, prefix = '', suffix = '' } = className
  const baseClass = raw || originalClassName
  return `${prefix}.${escapeSelector(baseClass)}${suffix}`
}

// Remove misplaced colons
export const removeColonFromBracket = (item) => item.replaceAll('}; ', '} ')

/**
 * Helper function to generate rules block
 */
export function generateRuleBlock(rules, isImportant, rulesOnly = false) {
  if (!rules) return null

  const wrapRules = (content) => (rulesOnly ? content : `{ ${content} }`)

  if (Array.isArray(rules)) {
    return wrapRules(processArrayRules(rules, isImportant))
  }

  if (typeof rules === 'object') {
    const content =
      'property' in rules
        ? generateCSSRule(rules.property, rules.value, isImportant, rules.isImportant)
        : processObjectRules(rules, isImportant)
    return wrapRules(content)
  }

  if (typeof rules === 'string' && rules.includes(':')) {
    return wrapRules(processStringRules(rules, isImportant))
  }

  return wrapRules(rules)
}

/**
 * Helper function to process variants
 */
export function processVariantSelector(variant, selector, rules, classNameObject) {
  if (!variant || typeof variant !== 'string') return null

  const getSelector = () =>
    classNameObject ? generateSelector(classNameObject, selector) : selector

  // Handle & replacement syntax (excluding @class variants)
  if (variant.includes('&') && !variant.includes('@class')) {
    if (classNameObject) {
      const parts = generateSelector(classNameObject, selector).split(escapeSelector(selector))
      return parts.length > 1
        ? `${parts.join(variant.replace(/&/g, escapeSelector(selector)))} ${rules}`
        : null
    }
    return `${variant.replace(/&/g, selector)} ${rules}`
  }

  // Handle @slot syntax
  if (variant.includes('@slot')) {
    return variant.replace('@slot', `${getSelector()} ${rules}`)
  }

  // Handle @class and @rules syntax
  if (variant.includes('@class')) {
    if (!variant.includes('@rules')) return null

    const cleanRules =
      rules.startsWith('{') && rules.endsWith('}') ? rules.slice(1, -1).trim() : rules.trim()

    return variant.replace('@class', getSelector()).replace('@rules', cleanRules)
  }

  return null
}
