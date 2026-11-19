import urllib.request
import re

req = urllib.request.Request('https://buildcores.com', headers={'User-Agent': 'Mozilla/5.0'})
html = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')

links = set(re.findall(r'href=["\'](/[^"\'\s>]+)["\']', html))
print("All links found:")
for l in sorted(links):
    if any(k in l.lower() for k in ['build', 'part', '3d', 'pc', 'explore', 'app', 'model', 'store']):
        print("  -", l)
