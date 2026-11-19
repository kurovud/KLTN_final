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
        
        if '3d-assets' in content or 'ghost-parts' in content:
            print(f"File {js_path} contains 3d-assets!")
            # Extract snippets around 3d-assets
            for match in re.finditer(r'3d-assets[^\'"` ]*', content):
                start = max(0, match.start() - 50)
                end = min(len(content), match.end() + 100)
                print("  Context:", content[start:end])
    except Exception as e:
        pass
