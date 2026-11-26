import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { buildThemeCss } from '../src/tokens/themeCss'

const out = resolve(import.meta.dirname, '../src/styles/themes.css')
// src/styles/ só tem o themes.css (gitignored), então não existe num clone novo.
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, buildThemeCss())
console.log(`themes.css gerado em ${out}`)
