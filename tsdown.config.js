import fs from 'node:fs'

const { name, version, license, author } = JSON.parse(fs.readFileSync('./package.json', 'utf-8'))

export default {
  target: 'es2018',
  entry: 'src/index.js',
  banner: `//! ${name} v${version} | ${license} (c) ${new Date().getFullYear()} ${author}`,
  format: ['esm', 'cjs', 'iife'],
  minify: false,
  sourcemap: false,
  outputOptions: {
    name: 'Tofu'
  }
}
