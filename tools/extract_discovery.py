"""Reduce the two dated FRIB discovery maps to the fields used by the atlas."""
import csv
import hashlib
import json
import sys
from pathlib import Path

RAW = Path(__file__).resolve().parents[1] / 'raw'


def records(path, digest):
    data = Path(path).read_bytes()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f'Expected the FRIB snapshot listed in docs/data.md for {path}')
    return json.loads(data).values()


isotopes = records(sys.argv[1], 'bae212ca9f191447a19a153cfe9d6c45450298284439c23b308ad947c1539b41')
isomers = records(sys.argv[2], 'ec0c325657c545fa2bc2394e39f622e0257a465e04a2432e879a1bdb3512cbbb')
rows = [(int(x['z']), int(x['a']), 0, '', int(x['year']))
        for x in isotopes if x['status'] == 'DISCOVERED' and int(x['z'])]
# These indices describe the FRIB snapshot, not the NUBASE2026 levels.
rows.extend((int(x['z']), int(x['a']), int(x['isomerIndex']), x['halflife'], int(x['year']))
            for x in isomers if 'isomerIndex' in x)
with (RAW / 'discovery.csv').open('w', encoding='ascii', newline='') as stream:
    writer = csv.writer(stream, lineterminator='\n')
    writer.writerow(['z', 'a', 'frib_m', 'half_life', 'year'])
    writer.writerows(sorted(rows))
