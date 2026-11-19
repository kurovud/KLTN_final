import urllib.request
import re

req = urllib.request.Request('https://www.buildcores.com/new-build', headers={'User-Agent': 'Mozilla/5.0'})
html = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')

js_files = set(re.findall(r'src="(/_next/static/[^"]+\.js)"', html))

for js_path in js_files:
    try:
        url = f'https://www.buildcores.com{js_path}'
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        content = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')
        
        if 'compressed-parts' in content or 'interactive_model_url' in content or '.glb.br' in content:
            print(f"File {js_path} matched!")
            for m in re.finditer(r'(?:compressed-parts|interactive_model_url|\.glb\.br)', content):
                start = max(0, m.start() - 100)
                end = min(len(content), m.end() + 200)
                print("  Snippet:", content[start:end])
    except Exception as e:
        pass
