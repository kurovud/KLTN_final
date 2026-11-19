import urllib.request
import re

url = 'https://www.buildcores.com/_next/static/chunks/14ivpedi1x5rk.js'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
content = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')

print("Length:", len(content))
# Find keywords like gltf, glb, load, loader, parse
for word in ['GLTFLoader', 'DRACOLoader', 'MeshoptDecoder', 'brotli', 'decompress', 'decrypt', 'fetch', 'ArrayBuffer']:
    matches = len(re.findall(word, content, re.I))
    print(f"{word}: {matches}")
