import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { MeshoptEncoder } from 'meshoptimizer/encoder'
import { MeshoptDecoder } from 'meshoptimizer/decoder'

export const extension = 'EXT_meshopt_compression'
export const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const align = size => Math.ceil(size / 4) * 4

export function parseGlb(bytes) {
  assert.equal(bytes.readUInt32LE(0), 0x46546c67)
  assert.equal(bytes.readUInt32LE(4), 2)
  assert.equal(bytes.readUInt32LE(8), bytes.length)
  const jsonSize = bytes.readUInt32LE(12)
  assert.equal(bytes.readUInt32LE(16), 0x4e4f534a)
  const document = JSON.parse(bytes.subarray(20, 20 + jsonSize).toString())
  const binStart = 20 + jsonSize
  assert.equal(bytes.readUInt32LE(binStart + 4), 0x004e4942)
  return { document, binary: bytes.subarray(binStart + 8, binStart + 8 + bytes.readUInt32LE(binStart)) }
}

// Storage metadata may change; scene, material, texture and accessor metadata must not.
export function contentHash(document) {
  const { buffers, bufferViews, extensionsUsed, extensionsRequired, ...content } = document
  assert.ok(buffers && bufferViews)
  assert.ok(!extensionsUsed?.some(name => name !== extension))
  assert.ok(!extensionsRequired?.some(name => name !== extension))
  return hash(JSON.stringify(content))
}

export async function decodeViews({ document, binary }) {
  await MeshoptDecoder.ready
  return document.bufferViews.map(view => {
    const compressed = view.extensions?.[extension]
    if (!compressed) {
      assert.equal(view.buffer, 0)
      return binary.subarray(view.byteOffset || 0, (view.byteOffset || 0) + view.byteLength)
    }
    assert.equal(compressed.buffer, 0)
    assert.equal(compressed.count * compressed.byteStride, view.byteLength)
    const decoded = new Uint8Array(view.byteLength)
    MeshoptDecoder.decodeGltfBuffer(decoded, compressed.count, compressed.byteStride,
      binary.subarray(compressed.byteOffset, compressed.byteOffset + compressed.byteLength), compressed.mode, compressed.filter)
    return Buffer.from(decoded)
  })
}

export async function compressModel(input) {
  await MeshoptEncoder.ready
  const original = parseGlb(input)
  const document = structuredClone(original.document)
  assert.equal(document.buffers.length, 1, 'Only single-buffer GLBs are supported')
  assert.ok(!document.extensionsUsed?.length, 'Input must be an uncompressed model')
  const chunks = []
  let offset = 0
  let fallbackLength = 0
  const append = data => {
    const start = offset
    chunks.push(Buffer.from(data), Buffer.alloc(align(data.length) - data.length))
    offset += align(data.length)
    return start
  }
  document.bufferViews = document.bufferViews.map((view, index) => {
    assert.equal(view.buffer, 0)
    const source = original.binary.subarray(view.byteOffset || 0, (view.byteOffset || 0) + view.byteLength)
    const accessors = document.accessors.filter(accessor => accessor.bufferView === index)
    if (!accessors.length) return { ...view, byteOffset: append(source) }
    // Deliberately no simplification, quantization, filters or vertex/triangle reordering.
    assert.equal(accessors.length, 1, 'Unsupported shared buffer view')
    const accessor = accessors[0]
    assert.ok(!accessor.sparse && !accessor.byteOffset)
    const stride = view.byteLength / accessor.count
    assert.ok(Number.isInteger(stride) && stride % 4 === 0 && stride <= 256)
    const mode = view.target === 34963 ? 'INDICES' : 'ATTRIBUTES'
    const encoded = MeshoptEncoder.encodeGltfBuffer(source, accessor.count, stride, mode, 0)
    if (encoded.length >= source.length) return { ...view, byteOffset: append(source) }
    const compressed = { buffer: 0, byteOffset: append(encoded), byteLength: encoded.length,
      byteStride: stride, count: accessor.count, mode, filter: 'NONE' }
    const result = { ...view, buffer: 1, byteOffset: fallbackLength, extensions: { [extension]: compressed } }
    fallbackLength += align(view.byteLength)
    return result
  })
  document.buffers = [{ byteLength: offset }, { byteLength: fallbackLength, extensions: { [extension]: { fallback: true } } }]
  document.extensionsUsed = [extension]
  document.extensionsRequired = [extension]
  const json = Buffer.from(JSON.stringify(document))
  const jsonChunk = Buffer.alloc(align(json.length), 0x20)
  json.copy(jsonChunk)
  const binary = Buffer.concat(chunks)
  const output = Buffer.alloc(28 + jsonChunk.length + binary.length)
  output.writeUInt32LE(0x46546c67, 0)
  output.writeUInt32LE(2, 4)
  output.writeUInt32LE(output.length, 8)
  output.writeUInt32LE(jsonChunk.length, 12)
  output.writeUInt32LE(0x4e4f534a, 16)
  jsonChunk.copy(output, 20)
  output.writeUInt32LE(binary.length, 20 + jsonChunk.length)
  output.writeUInt32LE(0x004e4942, 24 + jsonChunk.length)
  binary.copy(output, 28 + jsonChunk.length)
  const decoded = await decodeViews(parseGlb(output))
  const baseline = await decodeViews(original)
  decoded.forEach((view, index) => assert.deepEqual(view, baseline[index], `Buffer view ${index} changed`))
  assert.equal(contentHash(document), contentHash(original.document))
  assert.ok(output.length < input.length, 'No saving: retain original')
  return { output, verification: { originalBytes: input.length, optimizedBytes: output.length,
    originalSha256: hash(input), optimizedSha256: hash(output), contentSha256: contentHash(document),
    decodedViewSha256: baseline.map(hash) } }
}
