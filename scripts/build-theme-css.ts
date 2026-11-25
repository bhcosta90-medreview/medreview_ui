import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { buildThemeCss } from '../src/tokens/themeCss'

const out = resolve(import.meta.dirname, '../src/styles/themes.css')
writeFileSync(out, buildThemeCss())
console.log(`themes.css gerado em ${out}`)
