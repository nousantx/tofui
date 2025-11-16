import { TenoxUI } from '@tenoxui/core'
import { TofuPlugin } from './plugin.js'
import { Renderer, DEFAULT_LABEL } from './lib/renderer.js'
import { createMatcher } from './utils/createMatcher.js'

export function init(config) {
  const main = new TenoxUI({
    ...config,
    plugins: [
      TofuPlugin({ mark: config.markAt || 'both', name: config.name || DEFAULT_LABEL }),
      ...(config.plugins || [])
    ]
  })
  const ui = new Renderer({ main, ...config })

  return {
    main,
    ui,
    render: (cns) => ui.render(cns),
    getData: (cns) => main.process(cns)
  }
}

export { createMatcher } from './utils/createMatcher.js'
