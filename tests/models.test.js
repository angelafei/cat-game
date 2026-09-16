import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { parseGlb, decodeViews, hash, contentHash } from '../scripts/model-codec.mjs'

const report = JSON.parse(await readFile(new URL('../scripts/model-verification.json', import.meta.url)))
for (const [file, baseline] of Object.entries(report)) {
  test(`${file}: geometry, indices, textures and scene metadata are lossless`, async () => {
    const bytes = await readFile(new URL(`../public/${file}`, import.meta.url))
    const model = parseGlb(bytes)
    assert.equal(hash(bytes), baseline.optimizedSha256)
    assert.equal(contentHash(model.document), baseline.contentSha256)
    assert.deepEqual((await decodeViews(model)).map(hash), baseline.decodedViewSha256)
    assert.ok(bytes.length < baseline.originalBytes)
  })
}
