async function checkHeaders() {
  const url = 'https://static.buildcores.com/3d-assets/compressed-parts/66569a45160becec989a3bd7_low.glb.br'
  const res = await fetch(url)
  console.log('Status:', res.status)
  console.log('Headers:', Object.fromEntries(res.headers.entries()))
  const buf = Buffer.from(await res.arrayBuffer())
  console.log('Length:', buf.length)
  console.log('First 16 bytes (hex):', buf.subarray(0, 16).toString('hex'))
  console.log('First 16 bytes (ascii):', buf.subarray(0, 16).toString('ascii'))
}
checkHeaders()
