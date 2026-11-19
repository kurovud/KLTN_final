import urllib.request
import re

for path in ['/features/3d-pc-part-comparison', '/new-build', '/features/pc-case-size-comparison']:
    url = f'https://buildcores.com{path}'
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        html = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')
        # Search for .glb, .gltf, .obj, .fbx, .bin, api endpoints, cdn links
        matches = re.findall(r'https?://[^\s"\'<>]+\.(?:glb|gltf|bin|obj|fbx|draco)', html, re.I)
        cdn_matches = set(re.findall(r'https?://[^\s"\'<>]+(?:model|asset|mesh|3d|three)[^\s"\'<>]*', html, re.I))
        print(f"=== {path} ===")
        print(f"Direct 3D files: {matches}")
        print(f"Sample asset/3D matches: {list(cdn_matches)[:5]}")
    except Exception as e:
        print(f"=== {path} error: {e} ===")
