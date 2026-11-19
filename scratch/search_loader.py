import re

with open('scratch/buildcores_3d_chunk.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Search for any references to loader, decompress, wasm, zlib, pako, fflate, etc.
for word in ['brotli', 'wasm', 'draco', 'meshopt', 'decompress', 'worker', 'fetch', 'arrayBuffer']:
    matches = [m.start() for m in re.finditer(word, text, re.I)]
    print(f"Word '{word}': {len(matches)} occurrences")

# Find occurrences of .glb.br
for m in re.finditer(r'\.glb\.br', text):
    start = max(0, m.start() - 150)
    end = min(len(text), m.end() + 250)
    print("Match .glb.br context:\n", text[start:end])
