import { init, createMatcher } from './dist/index.mjs'

const { main, ui, extract, render, nx } = init({
  utilities: {
    bg: 'background',
    m: (value) => ({ rules: value && { margin: 0.25 * value + 'rem' } })
  },
  variants: {
    hover: '&:hover',
    max: (val) => val && `@media (width > ${val}) { @slot }`
  },
  plugins: [
    {
      name: 'functional-utility',
      utility: (ctx) => {
        if (typeof ctx.utility === 'function') return { ...ctx, ...ctx.utility(ctx.value) }
      }
    },
    function () {
      let variants, regex
      return {
        name: 'functional-variant',
        init(c) {
          variants = c.getVariants()
          regex = createMatcher({ utility: Object.keys(variants).join('|') })
        },
        regexp: ({ patterns }) => ({ patterns: { variant: patterns.variant + '|[\\w.-]+' } }),
        variant(v) {
          const [, , variant, value] = v.match(regex)
          if (typeof variants[variant] === 'function') {
            const vari = variants[variant](value)
            return vari
          }
        }
      }
    }
  ],
  apply: { body: 'bg-red' }
})

console.log(main.matcher)

const code = `<div class="bg-red !hover:bg-yellow !hover:m-100 max-768px:bg-red"></div>`

const classNames = extract(code)
const styles = render(classNames)

console.log(classNames, '\n', styles)
console.log(ui.processStringOrArray(classNames))
