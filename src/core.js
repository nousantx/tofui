//! @tenoxui/core v3.2.0-rc.2 | MIT (c) 2025 TenoxUI
var e = class {
  constructor(e = 1e3) {
    ;((this.cache = new Map()), (this.maxSize = e))
  }
  get(e) {
    if (!this.cache.has(e)) return
    let t = this.cache.get(e)
    return (this.cache.delete(e), this.cache.set(e, t), t)
  }
  set(e, t) {
    if (this.cache.has(e)) this.cache.delete(e)
    else if (this.cache.size >= this.maxSize) {
      let e = this.cache.keys().next().value
      this.cache.delete(e)
    }
    this.cache.set(e, t)
  }
  clear() {
    this.cache.clear()
  }
  get size() {
    return this.cache.size
  }
}
const t = (e) => e.replace(/[.*+?^${}()|[\]\\/-]/g, `\\$&`),
  n = `[\\w.-]+`
function r(e, t, r) {
  let i = (e) => (Array.isArray(e) ? e.flat(1 / 0) : [e]).filter(Boolean).join(`|`) || n
  return RegExp(`^(?:(?<variant>${i(e)}):)?(?<utility>${i(t)})(?:-(?<value>${i(r)}?))?$`)
}
function i(e) {
  let t = []
  for (let n of e)
    if (typeof n == `function`) {
      let e = n()
      Array.isArray(e) ? t.push(...e) : t.push(e)
    } else Array.isArray(n) ? t.push(...n) : t.push(n)
  return t
}
function a(e, t, n) {
  console.error(`Plugin "${t}" ${e} failed:`, n)
}
const o = (e) => e !== void 0
var s = class {
    constructor({ variants: t, utilities: n, plugins: r = [], cacheSize: a = 1e3 } = {}) {
      ;((this._matcherCache = null),
        (this.processValue = (e) => this.processAny(`value`, e)),
        (this.processVariant = (e) => this.processAny(`variant`, e)),
        (this.utilities = n || {}),
        (this.variants = t || {}),
        (this.plugins = i(r).sort((e, t) => (t.priority || 0) - (e.priority || 0))),
        (this.matcher = null),
        (this._parseCache = new e(a)),
        (this._valueCache = new e(a)),
        (this._variantCache = new e(a)),
        (this._utilityCache = new e(a * 2)),
        (this._cnCache = new e(a * 2)),
        (this._hooks = new Map()),
        this._initializePlugins(),
        this._initializeMatcher())
    }
    sanitizePlugin(e) {
      if (!this._hooks.has(e)) {
        let t = this.plugins
          .filter((t) => t[e])
          .sort((e, t) => (t.priority || 0) - (e.priority || 0))
        this._hooks.set(e, t)
      }
      return this._hooks.get(e)
    }
    use(...e) {
      let t = i(e)
      return (
        this.plugins.push(...t),
        this.plugins.sort((e, t) => (t.priority || 0) - (e.priority || 0)),
        (this._matcherCache = null),
        this._hooks.clear(),
        this.clearCache(),
        this._initializePlugins(),
        this._initializeMatcher(),
        this
      )
    }
    processPlugin(e, ...t) {
      for (let n of this.sanitizePlugin(e))
        if (n[e])
          try {
            let r = n[e],
              i = r(...t)
            if (i !== void 0) return i
          } catch (t) {
            a(e, n.name, t)
          }
    }
    _initializePlugins() {
      this.processPlugin(`init`, {
        getUtilities: () => this.utilities,
        getVariants: () => this.variants,
        process: {
          value: (e) => this.processValue(e),
          variant: (e) => this.processVariant(e),
          utility: (e) => this.processUtility(e),
          className: (e) => this.processClassName(e),
          classNames: (e) => this.process(e)
        },
        parser: (e) => this.parse(e),
        regexp: () => this.regexp(),
        addUtility(e, t) {
          this.addUtility(e, t)
        },
        addVariant(e, t) {
          this.addVariant(e, t)
        },
        addUtilities(e) {
          this.addUtilities(e)
        },
        addVariants(e) {
          this.addVariants(e)
        },
        invalidateCache: () => this.invalidateCache()
      })
    }
    _initializeMatcher() {
      this.matcher = this.regexp()
    }
    addUtility(e, t) {
      return ((this.utilities = { ...this.utilities, [e]: t }), this.invalidateCache(), this)
    }
    addVariant(e, t) {
      return ((this.variants = { ...this.variants, [e]: t }), this.invalidateCache(), this)
    }
    addUtilities(e) {
      return ((this.utilities = { ...this.utilities, ...e }), this.invalidateCache(), this)
    }
    addVariants(e) {
      return ((this.variants = { ...this.variants, ...e }), this.invalidateCache(), this)
    }
    removeUtility(e) {
      let { [e]: t, ...n } = this.utilities
      return ((this.utilities = n), this.invalidateCache(), this)
    }
    removeVariant(e) {
      let { [e]: t, ...n } = this.variants
      return ((this.variants = n), this.invalidateCache(), this)
    }
    invalidateCache() {
      ;((this._matcherCache = null),
        this._hooks.clear(),
        this.clearCache(),
        this._initializeMatcher())
    }
    clearCache() {
      ;(this._parseCache.clear(),
        this._valueCache.clear(),
        this._variantCache.clear(),
        this._utilityCache.clear(),
        this._cnCache.clear())
    }
    getCacheStats() {
      return {
        parse: this._parseCache.size,
        processValue: this._valueCache.size,
        processVariant: this._variantCache.size,
        processUtility: this._utilityCache.size,
        processClassName: this._cnCache.size
      }
    }
    regexp() {
      if (this._matcherCache) return this._matcherCache
      let e = (e = {}) => Object.keys(e).map(t).join(`|`),
        i = { variant: e(this.variants) || n, utility: e(this.utilities) || n, value: n },
        o = r(i.variant, i.utility, i.value)
      for (let e of this.sanitizePlugin(`regexp`))
        if (e.regexp)
          try {
            let t = { patterns: i, regexp: o },
              n = e.regexp(t)
            if (n)
              if ((n.patterns && (i = { ...i, ...n.patterns }), n.regexp)) {
                let e = n.regexp
                o = typeof e == `string` ? new RegExp(e) : e
              } else o = r(i.variant, i.utility, i.value)
          } catch (t) {
            a(`regexp`, e.name, t)
          }
      return ((this._matcherCache = { patterns: i, regexp: o }), this._matcherCache)
    }
    parse(e) {
      if (!e || typeof e != `string`) return null
      let t = this._parseCache.get(e)
      if (t) return t
      let { patterns: n, regexp: r } = this.regexp(),
        i = this.processPlugin(`parse`, e, { patterns: n, regexp: r }),
        a = o(i) ? i : e.match(r)
      return (this._parseCache.set(e, a), a)
    }
    processAny(e, t) {
      if (![`value`, `variant`].includes(e) || !t) return null
      let n = e === `value` ? this._valueCache : this._variantCache,
        r = n.get(t)
      if (r) return r
      let i = this.processPlugin(e, t),
        a = e === `variant` ? this.variants[t] || null : t,
        s = o(i) ? i : a
      return (n.set(t, s), s)
    }
    processUtility({ variant: e = null, utility: t = ``, value: n = ``, className: r = `` } = {}) {
      let i = `${e || ``}:${t}:${n}:${r}`,
        a = this._utilityCache.get(i)
      if (a) return a
      let s = {
          className: r,
          utility: this.utilities[t],
          value: this.processValue(n),
          variant: e ? this.processVariant(e) : null,
          match: this.parse(r)
        },
        c = this.processPlugin(`beforeUtility`, s) || s,
        l = this.processPlugin(`utility`, c),
        u = o(l) ? l : c,
        d = this.processPlugin(`afterUtility`, u),
        f = o(d) ? d : u
      return (this._utilityCache.set(i, f), f)
    }
    processClassName(e) {
      if (!e || typeof e != `string`) return null
      let t = this._cnCache.get(e)
      if (t) return t
      let n = this.processPlugin(`process`, e)
      if (o(n)) return (this._cnCache.set(e, n), n)
      let r = this.parse(e)
      if (!r) return (this._cnCache.set(e, null), null)
      let [, i, a, s] = r,
        c = this.processUtility({ variant: i, utility: a, value: s, className: e })
      return (this._cnCache.set(e, c), c || null)
    }
    process(e) {
      let t = Array.isArray(e) ? e : e.split(/\s+/)
      if (t.length === 0) return []
      let n = []
      for (let e = 0; e < t.length; e++) {
        let r = this.processClassName(t[e])
        r && n.push(r)
      }
      return this.processPlugin(`done`, n) || n
    }
  },
  c = s
export { s as TenoxUI, c as default }
