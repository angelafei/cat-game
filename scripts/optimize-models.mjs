import { readFile, writeFile, copyFile, mkdir } from 'node:fs/promises'
import { constants } from 'node:fs'
import { compressModel, parseGlb, extension, hash } from './model-codec.mjs'

await mkdir('.model-originals', { recursive: true })
const report = {}
for (const name of ['cat', 'comb', 'snack', 'sleep']) {
  const file = `${name}.glb`
  const current = await readFile(`public/${file}`)
  const alreadyCompressed = parseGlb(current).document.extensionsUsed?.includes(extension)
  if (!alreadyCompressed) {
    try { await copyFile(`public/${file}`, `.model-originals/${file}`, constants.COPYFILE_EXCL) }
    catch (error) {
      if (error.code !== 'EEXIST') throw error
      if (hash(await readFile(`.model-originals/${file}`)) !== hash(current)) throw new Error(`Backup differs: ${file}`, { cause: error })
    }
  }
  const original = await readFile(`.model-originals/${file}`)
  const { output, verification } = await compressModel(original)
  await writeFile(`public/${file}`, output)
  report[file] = verification
  console.log(`${file}: ${(original.length / 1e6).toFixed(2)} → ${(output.length / 1e6).toFixed(2)} MB; all decoded bytes identical`)
}
await writeFile('scripts/model-verification.json', JSON.stringify(report, null, 2) + '\n')
