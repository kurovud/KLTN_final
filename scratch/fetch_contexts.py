import urllib.request
import re

url = 'https://www.buildcores.com/_next/static/chunks/14ivpedi1x5rk.js'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
content = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')

for m in re.finditer(r'fetch\(', content):
    start = max(0, m.start() - 100)
    end = min(len(content), m.end() + 200)
    print("Fetch context:\n", content[start:end])
    print("-" * 40)
