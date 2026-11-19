import urllib.request
import re

req = urllib.request.Request('https://www.buildcores.com/new-build', headers={'User-Agent': 'Mozilla/5.0'})
html = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')

js_files = set(re.findall(r'src="(/_next/static/[^"]+\.js)"', html))

three_files = []
for js_path in js_files:
    try:
        url = f'https://www.buildcores.com{js_path}'
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        content = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')
        
        if 'three' in content.lower() or 'webgl' in content.lower() or 'canvas' in content.lower():
            three_files.append((js_path, len(content)))
    except Exception as e:
        pass

print("JS files with three/webgl/canvas:")
for f, l in sorted(three_files, key=lambda x: -x[1])[:10]:
    print(f"  {f} ({l} bytes)")
