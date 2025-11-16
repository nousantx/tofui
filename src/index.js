import { TenoxUI } from '@tenoxui/core'
import { TofuPlugin } from './plugin.js'
import { Renderer, DEFAULT_LABEL } from './lib/renderer.js'
import { createMatcher } from './utils/createMatcher.js'
import Ngurai from '@nguraijs/core'

export function init(config) {
  const main = new TenoxUI({
    ...config,
    plugins: [
      TofuPlugin({ mark: config.markAt || 'both', name: config.name || DEFAULT_LABEL }),
      ...(config.plugins || [])
    ]
  })
  const ui = new Renderer({ main, ...config })
  const nx = new Ngurai({
    tokensOnly: true,
    noSpace: true,
    noUnknownTokens: true,
    tokens: {
      className: [
        createMatcher(main.matcher.patterns, { strict: false, valueMode: 2 }),
        createMatcher(main.matcher.patterns, { withValue: false, strict: false }),
        ...(config.classNameSafelist || [])
      ]
    }
  })
  return {
    main,
    ui,
    nx,
    render: (cns) => ui.render(cns),
    getData: (cns) => main.process(cns),
    extract: (content) =>
      [
        ...new Set(
          nx
            .process(content)
            .flatMap((line) => line.filter((token) => token.type === 'className'))
            .map((token) => token.value)
        )
      ]
        .map((className) => ui.processStringOrArray(className).length > 0 && className)
        .filter(Boolean)
  }
}

export { createMatcher } from './utils/createMatcher.js'
