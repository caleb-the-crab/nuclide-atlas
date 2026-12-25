"""Build the browser dataset using only the Python 3 standard library."""
import csv
import json
import re
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / 'raw'
RAW.mkdir(exist_ok=True)
sources = {
    'nubase.txt': 'https://www-nds.iaea.org/amdc/ame2020/nubase_4.mas20.txt',
    'iaea.csv': 'https://www-nds.iaea.org/relnsd/v1/data?fields=ground_states&nuclides=all',
    'elements.json': 'https://raw.githubusercontent.com/lmmentel/mendeleev-data/665935bc115d1aaed8a8264ce4cb54c9be8b75f7/data/json/elements.json'
}
for file, url in sources.items():
    path = RAW / file
    if not path.exists():
        with urlopen(Request(url, headers={'User-Agent': 'Mozilla/5.0 NuclideAtlas'}), timeout=90) as response:
            path.write_bytes(response.read())

elements = [None] * 119
for e in json.loads((RAW/'elements.json').read_text(encoding='utf8')):
    z = e['atomic_number']
    # La and Ac in group 3, Ce–Lu and Th–Lr inserted after group 3.
    g = e['group_id']
    col = z - 54 if 57 <= z <= 71 else z - 86 if 89 <= z <= 103 else g if g <= 3 else g + 14
    elements[z] = dict(symbol=e['symbol'], name=e['name'], block=e['block'], period=e['period'],
                       col=col, config=e['electronic_configuration'])
assert len({(e['col'], e['period']) for e in elements[1:]}) == 118
with (RAW/'iaea.csv').open(encoding='utf-8-sig') as stream:
    live = {(int(x['z']), int(x['n'])): x for x in csv.DictReader(stream) if int(x['z'])}
base = {}
for line in (RAW/'nubase.txt').read_text(encoding='utf8').splitlines():
    if line.startswith('#') or line[7] != '0':
        continue
    z, a = int(line[4:7]), int(line[:3])
    if z and line[114:118].strip():
        base[z, a-z] = line

year = 365.25 * 86400
units = {'s':1, 'm':60, 'h':3600, 'd':86400, 'y':year}
units.update({p+'s':10**(-3*i) for i,p in enumerate('munpfazy',1)})
units.update({p+'y':year*10**(3*i) for i,p in enumerate('kMGTPEZY',1)})

def lifetime(key):
    x = base.get(key)
    if x:
        val, unit = x[69:78].strip(), x[78:80].strip()
        if val == 'stbl':
            return 'stable', 'Stable'
        if unit:
            number = float(val.strip('~<>#'))
            display_unit = unit.replace('us','µs').replace('y','yr') if unit != 'ys' else unit
            if unit == 'm':
                display_unit = 'min'
            label = val.replace('#','').replace('~','≈') + ' ' + display_unit
            return float(f'{number*units[unit]:.8g}'), label + (' (est.)' if '#' in val else '')
    row = live.get(key, {})
    if row.get('half_life_sec'):
        seconds = float(row['half_life_sec'])
        op = {'LT':'<','GT':'>','AP':'≈','GE':'≥','LE':'≤','':''}[row['operator_hl']]
        # Widths have inverse limits when converted to times.
        if 'eV' in row['unit_hl']:
            op = op.translate(str.maketrans('<>≤≥','><≥≤'))
        return seconds, f'{op}{seconds:.4g} s (IAEA)'
    return None, 'Unknown'

# Each entry is (change in Z, change in N, emitted neutral atomic masses
# expressed as mass excess in keV). Use AME2020 values via LiveChart.
n, h, he = 8071.31806, 7288.971064, 2424.91587
modes = {'A':(-2,-2,he), 'B-':(1,-1,0), 'B+':(-1,1,0), 'EC':(-1,1,0),
         'e+':(-1,1,1021.9979), '2B-':(2,-2,0), 'B-A':(-1,-3,he),
         'B+A':(-3,-1,he), 'B-p':(0,-1,h), 'B-d':(0,-2,13135.722895),
         'B-t':(0,-3,14949.8109), 'B+pA':(-4,-1,h+he)}
for i in range(1,5):
    prefix = str(i) if i > 1 else ''
    modes[prefix+'n'] = (0,-i,n*i)
    modes[prefix+'p'] = (-i,0,h*i)
    modes['B-'+prefix+'n'] = (1,-1-i,n*i)
    modes['B+'+prefix+'p'] = (-1-i,1,h*i)
for key, row in live.items():
    z, neutron = key
    if row['me_systematics']=='N' and row['massexcess'] and z >= 6:
        modes[str(z+neutron)+elements[z]['symbol']] = (-z,-neutron,float(row['massexcess']))

def excess(key):
    row = live.get(key,{})
    if row.get('me_systematics') == 'N' and row['massexcess']:
        return float(row['massexcess'])
    if key in base:
        val = base[key][18:31].strip()
        if val and '#' not in val:
            return float(val)

def energy(parent, daughter, cost):
    a,b = excess(parent), excess(daughter)
    if a is not None and b is not None and a-b > cost:
        return round(a-b-cost,4)

def reported(key):
    if key not in base:
        x = live[key]
        for i in '123':
            code, value = x['decay_'+i], x['decay_'+i+'_%']
            if code and value:
                code = {'P':'p','2P':'2p','N':'n','EC+B+':'B+','B+':'e+'}.get(code,code)
                yield code, float(value) if value else None, '' if value else '?'
        return
    for part in base[key][119:].split(';'):
        # A bare ? denotes an unobserved mode. =? is observed, intensity unknown.
        match = re.match(r'([a-zA-Z0-9+-]+)([=~<>])\s*(\?|[\d.]+(?:e-?\d+)?)(#?)',part.strip())
        if not match:
            continue
        code, op, value, est = match.groups()
        if code == 'IS':
            continue
        op = '≈' if op == '~' or est else '' if op == '=' else op
        yield ('B+' if code == 'EC+B+' else code), None if value == '?' else float(value), op

keys = sorted(base.keys() | live.keys())
ids = {key:i for i,key in enumerate(keys)}
def branches(key):
    items = list(reported(key))
    codes = {m for m,v,o in items}
    for mode, pct, op in items:
        if pct == 0:
            continue
        if mode == 'B+' and {'EC','e+'} <= codes:
            continue  # individually measured components replace their sum
        if mode == 'e+' and 'B+' in codes and 'EC' not in codes:
            continue  # incomplete split, retain only the inclusive measurement
        note = ''
        if mode in ('B-','B+'):
            delayed = [(v,o) for m,v,o in items if m.startswith(mode) and m!=mode]
            if delayed:
                if pct is not None and all(v is not None and o not in ('<','>') for v,o in delayed):
                    pct = round(pct-sum(v for v,o in delayed),10)
                    if pct <= 0:
                        continue
                    op, note = '≈', 'residual'
                else:
                    # Exclusive daughter intensity is indeterminate.
                    note = 'inclusive ' + (op+f'{pct:g}%' if pct is not None else 'unknown')
                    pct, op = None, ''
        to, q = None, None
        if mode in modes:
            dz, dn, cost = modes[mode]
            daughter = key[0]+dz,key[1]+dn
            to = ids.get(daughter)
            q = energy(key,daughter,cost)
            if mode == 'B+' and q and q <= 1021.9979:
                mode = 'EC'
        yield [mode,to,pct,q,op,note]

rows = []
for key in keys:
    z, neutron = key
    sec,label = lifetime(key)
    rows.append([z,neutron,sec,label,live.get(key,{}).get('abundance') or None,
                 key not in base,list(branches(key))])

def check(symbol, mass, code, daughter, probability, keV):
    z = next(i for i,e in enumerate(elements) if e and e['symbol']==symbol)
    row = rows[ids[z,mass-z]]
    edge = next(b for b in row[-1] if b[0]==code)
    dz,dn = rows[edge[1]][:2]
    assert elements[dz]['symbol']+str(dz+dn)==daughter and edge[2]==probability and abs(edge[3]-keV)<0.1
    print(symbol,mass,code,daughter,edge[2],'%',edge[3],'keV')

check('K',40,'B-','Ca40',89.28,1310.9)
check('K',40,'B+','Ar40',10.72,1504.4)
check('U',238,'A','Th234',100,4269.9)
check('Na',22,'e+','Ne22',90.57,1821.33)
check('Na',22,'EC','Ne22',9.43,2843.325)
check('Li',9,'B-','Be9',49.5,13606.5)
assert all(to is None for r in rows for mode,to,*_ in r[-1] if 'SF' in mode)
assert all(0<=pct<=100 for r in rows for _,_,pct,*_ in r[-1] if pct is not None)
print(len(rows),'records,',sum(r[2]=='stable' for r in rows),'stable')
(ROOT/'public/data.json').write_text(json.dumps(dict(elements=elements,rows=rows,sources=sources),
    ensure_ascii=False,separators=(',',':')),encoding='utf8')
