import urllib.request, ssl, re

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

req = urllib.request.Request('https://sunraintoday.com/sunrain-gallery/index.html', headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req, context=ctx, timeout=10) as r:
    html = r.read().decode('utf-8', errors='ignore')

scripts = re.findall(r'<script.*?src=["\'](.*?)["\']', html)
print('Scripts:', scripts)

# Find marquee / strip / hero / canvas
print('Looking for marquee / canvas in html:')
for line in html.split('\n'):
    if any(k in line.lower() for k in ['marquee', 'strip', 'hero', 'canvas', 'water', 'sky', 'track', 'scroll', 'banner']):
        print(line[:120])
