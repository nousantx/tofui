const DEFAULT_GLOBAL_PATTERN = '[\\w.-]+'

export function createMatcher(patterns, options = {}) {
  const {
    strict = true,
    withValue = true,
    strictValue = false,
    valueMode = 1,
    markAt = 'both'
  } = options

  const parts = []

  const markPatterns = {
    both: { start: '!?', end: '!?' },
    start: { start: '!?', end: '' },
    end: { start: '', end: '!?' },
    none: { start: '', end: '' }
  }

  const marks = markPatterns[markAt] || markPatterns.both

  if (strict) parts.push('^')

  parts.push(marks.start)

  // Variants
  parts.push(`(?:(?<variant>${patterns.variant || DEFAULT_GLOBAL_PATTERN}):)?`)

  // Properties/Utilities
  parts.push(`(?<utility>${patterns.utility || DEFAULT_GLOBAL_PATTERN})`)

  // Values
  if (withValue) {
    parts.push(
      strictValue
        ? `-(?<value>${patterns.value || DEFAULT_GLOBAL_PATTERN})` // must exist
        : `(?:-${valueMode === 2 ? ')(' : ''}(?<value>${patterns.value || DEFAULT_GLOBAL_PATTERN}))?` // optional
    )
  }

  parts.push(marks.end)

  if (strict) parts.push('$')

  return new RegExp(parts.join(''))
}
