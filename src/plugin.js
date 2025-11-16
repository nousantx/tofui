import { DEFAULT_LABEL } from './lib/renderer.js'

export const TofuInit = ({ mark = 'both', name = DEFAULT_LABEL }) => {
  const marks = {
    start: (r) => `^!?${r}$`,
    end: (r) => `^${r}!?$`,
    both: (r) => `^!?${r}!?$`,
    none: (r) => `^${r}$`
  }
  return {
    name: 'tofu:init',
    priority: -1000,
    regexp: ({ regexp }) => ({
      regexp: marks[mark] ? marks[mark](regexp.source.slice(1, -1)) : regexp
    }),
    beforeUtility: (ctx) => ({ use: name, isImportant: ctx.className.includes('!'), ...ctx })
  }
}

export const TofuPlugin = ({ mark = 'both', name = DEFAULT_LABEL }) => [
  TofuInit({ mark, name }),
  {
    name: 'tofu:plugin',
    afterUtility(ctx) {
      const { utility, value, ...rest } = ctx
      let rules = { property: utility, value }
      if ('rules' in ctx) {
        if (!ctx.rules) return null
        rules = ctx.rules
      }
      return { ...rest, rules }
    }
  }
]

export default TofuPlugin
