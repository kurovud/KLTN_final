import urllib.request
import zlib
import gzip
import bz2
import lzma

url = 'https://static.buildcores.com/3d-assets/compressed-parts/66569a45160becec989a3bd7_low.glb.br'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
data = urllib.request.urlopen(req).read()
print(f"Downloaded {len(data)} bytes. Hex prefix: {data[:16].hex()}")

# Try different offsets (e.g. 0 to 32 bytes) with brotli if possible or zlib
for offset in [0, 4, 8, 12, 16]:
    sub = data[offset:]
    for name, fn in [
        ('zlib', zlib.decompress),
        ('raw deflate', lambda d: zlib.decompress(d, -15)),
        ('gzip', gzip.decompress),
        ('bz2', bz2.decompress),
        ('lzma', lzma.decompress),
    ]:
        try:
            out = fn(sub)
            print(f"SUCCESS with {name} at offset {offset}! Unpacked {len(out)} bytes. Magic: {out[:4]}")
        except Exception:
            pass
