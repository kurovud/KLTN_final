import zlib from 'zlib'
import { writeFileSync } from 'fs'

async function testDownload() {
  const url = 'https://static.buildcores.com/3d-assets/compressed-parts/66569a45160becec989a3bd7_low.glb.br'
  console.log('Downloading', url)
  const res = await fetch(url)
  if (!res.ok) {
    console.error('Failed to download:', res.status, res.statusText)
    return
  }
  const arrayBuffer = await res.arrayBuffer()
  const compressedBuffer = Buffer.from(arrayBuffer)
  console.log('Downloaded bytes:', compressedBuffer.length)

  const decompressed = zlib.brotliDecompressSync(compressedBuffer)
  console.log('Decompressed bytes:', decompressed.length)

  // Verify glTF header: 0x46546C67 (ASCII "glTF")
  const magic = decompressed.toString('ascii', 0, 4)
  console.log('Magic header:', magic)

  if (magic === 'glTF') {
    writeFileSync('scratch/hyte_y70_buildcores.glb', decompressed)
    console.log('Successfully saved scratch/hyte_y70_buildcores.glb!')
  }
}

testDownload().catch(console.error)
