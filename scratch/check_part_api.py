import urllib.request
import json

url = 'https://api.buildcores.com/trpc/parts.getPartListItems?input=%7B%22partCategory%22%3A%22PCCase%22%2C%22limit%22%3A5%2C%22skip%22%3A0%2C%22filters%22%3A%5B%5D%2C%22region%22%3A%22US%22%7D'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
res = urllib.request.urlopen(req).read().decode('utf-8')
data = json.loads(res)

with open('scratch/buildcores_parts_sample.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2)

print("Saved sample part list")
# Print fields of first item
items = data.get('result', {}).get('data', {}).get('json', {}).get('items', [])
if items:
    print("Sample item keys:", list(items[0].keys()))
    print("Has 3D / model fields:", {k: v for k, v in items[0].items() if '3d' in k.lower() or 'model' in k.lower() or 'mesh' in k.lower() or 'asset' in k.lower() or 'id' in k.lower()})
