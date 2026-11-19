import urllib.request
import re

# Fetch homepage and list all js chunk urls
req = urllib.request.Request('https://www.buildcores.com/new-build', headers={'User-Agent': 'Mozilla/5.0'})
html = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')

js_files = set(re.findall(r'src="(/_next/static/[^"]+\.js)"', html))
print(f"Found {len(js_files)} JS files")

found_urls = set()
for js_path in js_files:
    try:
        url = f'https://www.buildcores.com{js_path}'
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        content = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')
        
        # Search for .glb, .gltf, 3d-assets, cdn, s3, storage, cloudfront
        matches = re.findall(r'https?://[a-zA-Z0-9.\-_/]+(?:3d-assets|models?|parts?|glb|gltf)[a-zA-Z0-9.\-_/]*', content, re.I)
        for m in matches:
            found_urls.add(m)
        
        # Search for internal paths like /3d/ or /models/
        paths = re.findall(r'["\'](/3d-assets/[^"\']+)["\']', content)
        for p in paths:
            found_urls.add(f"https://static.buildcores.com{p}")
    except Exception as e:
        pass

print("=== Found 3D / Asset endpoints in BuildCores JS ===")
for u in sorted(found_urls):
    print(" ", u)
