import urllib.request
import re

req = urllib.request.Request('https://www.buildcores.com/3d-comparison?category=PCCase', headers={'User-Agent': 'Mozilla/5.0'})
html = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')

matches = re.findall(r'href="([^"]+)"[^>]*>.*?3D Part Gallery', html, re.I | re.DOTALL)
print("Gallery matches:", matches)
all_3d = re.findall(r'href="([^"]+)"[^>]*>[^<]*3D[^<]*<', html, re.I)
print("All 3D links:", all_3d)
