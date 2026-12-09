import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { parse } from 'yaml'

const directory = new URL('../content/', import.meta.url)
const result: unknown[] = []
for (const section of ['academy', 'missions', 'incidents'] as const) {
  const folder = new URL(section + '/', directory)
  for (const name of (await readdir(folder)).sort()) {
    if (!name.endsWith('.md') && !name.endsWith('.json')) continue
    const text = await readFile(new URL(name, folder), 'utf8')
    try {
      if (name.endsWith('.json')) {
        result.push({ ...JSON.parse(text), section, external: true })
      } else {
        const match = /^(?:\uFEFF)?---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(text)
        if (!match) throw new Error('Missing front matter')
        result.push({ ...parse(match[1]), body: match[2], section, external: true })
      }
    } catch (error) { throw new Error(`${section}/${name}`, { cause: error }) }
  }
}
const target = new URL('../src/content/generated/', import.meta.url)
await mkdir(target, { recursive: true })
await writeFile(new URL('catalog.json', target), JSON.stringify(result, null, 2) + '\n')
await import('./validate-content')
