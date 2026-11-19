import urllib.request

url = 'https://www.buildcores.com/_next/static/chunks/33mu7f9v_95aw.js'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
content = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')

with open('scratch/buildcores_3d_chunk.js', 'w', encoding='utf-8') as f:
    f.write(content)

print(f"Downloaded buildcores_3d_chunk.js: {len(content)} chars")
