import { readFileSync } from 'fs'

const text = readFileSync('scratch/buildcores_3d_chunk.js', 'utf-8')

for (const keyword of ['.glb.br', 'glb.br', 'brotli', 'Decompress', 'decode', 'decrypt', 'compressed-parts']) {
  const idx = text.indexOf(keyword)
  console.log(`Keyword "${keyword}": found at ${idx}`)
  if (idx !== -1) {
    console.log("  Snippet:", text.substring(Math.max(0, idx - 100), Math.min(text.length, idx + 200)))
  }
}
