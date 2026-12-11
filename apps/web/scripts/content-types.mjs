import { readFile, writeFile } from 'node:fs/promises'
import { URL } from 'node:url'
import { compile } from 'json-schema-to-typescript'

const schema = JSON.parse(await readFile(new URL('../../../schemas/content-v1.schema.json', import.meta.url), 'utf8'))
const declarations = await compile({
  title: 'ContentContract',
  type: 'object',
  properties: {
    catalog: { $ref: '#/$defs/Catalog' },
    story: { $ref: '#/$defs/Story' },
  },
  $defs: schema.$defs,
}, 'ContentContract')
await writeFile(new URL('../src/content.generated.ts', import.meta.url), declarations)
