import re

with open('scratch/buildcores_3d_chunk.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Look for all occurrences of .glb, .gltf, model, asset
glb_matches = set(re.findall(r'https?://[^\s"\'`]+\.glb', text))
print("All .glb matches in 3D chunk:")
for g in sorted(glb_matches):
    print(" ", g)

# Look for template strings or functions constructing model URLs
url_builders = re.findall(r'https?://static\.buildcores\.com[^\s"\'`]+', text)
print("\nAll static.buildcores.com URLs:")
for u in set(url_builders):
    print(" ", u)

# Search for any functions that construct 3d asset URLs
patterns = re.findall(r'3d-assets/[^\s"\'`]+', text)
print("\nAll 3d-assets patterns:")
for p in set(patterns):
    print(" ", p)
