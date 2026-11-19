from pathlib import Path
import sys
sys.stdout.reconfigure(encoding='utf-8')
p = Path('Data/import_to_db.py').resolve().parent
print('Script dir:', p)
print('Parent (ROOT):', p.parent)
db = p.parent / 'database' / 'runtime_store.json'
print('DB path:', db)
print('DB exists:', db.exists())
