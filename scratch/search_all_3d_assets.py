import os
import re

matches = set()
for f in os.listdir('scratch'):
    if f.endswith('.js'):
        with open(os.path.join('scratch', f), 'r', encoding='utf-8', errors='ignore') as fp:
            text = fp.read()
            found = re.findall(r'https?://static\.buildcores\.com/3d-assets/[^\s"\'`,;()<>]+', text)
            for item in found:
                matches.add(item)

print(f"Total unique 3d-assets URLs found: {len(matches)}")
for m in sorted(matches):
    print(" ", m)
