async function testWithoutBr() {
  const base = 'https://static.buildcores.com/3d-assets/compressed-parts/66569a45160becec989a3bd7'
  for (const suffix of ['_low.glb', '_medium.glb', '_high.glb', '.glb']) {
    const url = base + suffix
    const res = await fetch(url)
    console.log(url, '=> Status:', res.status)
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer())
      console.log('  Magic:', buf.subarray(0, 4).toString('ascii'), 'Size:', buf.length)
    }
  }
}
testWithoutBr()
