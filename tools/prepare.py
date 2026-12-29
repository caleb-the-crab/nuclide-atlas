"""Build the browser dataset using only the Python 3 standard library."""
import csv
import json
import re
from collections import defaultdict
from math import isclose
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
    live = {(int(x['z']), int(x['n']), 0): x for x in csv.DictReader(stream) if int(x['z'])}
base = {}
for line in (RAW/'nubase.txt').read_text(encoding='utf8').splitlines():
    if line.startswith('#') or line[7] not in '0123456' or not line[114:118].strip():
        continue
    z, a, index = int(line[4:7]), int(line[:3]), int(line[7])
    if index:
        # Codes 3–6 can also designate ordinary levels and resonances.
        # Use the evaluation's nominal 100 ns scale, including reported bounds.
        value, unit = line[69:78].strip(), line[78:80].strip()
        if 'non-exist' in line or (value != 'stbl' and unit not in ('ns','us','ms','s','m','h','d','y','ky','My')):
            continue
        if unit == 'ns' and (float(value.strip('~<>#')) < 100 or value == '<100'):
            continue
    if z:
        base[z, a-z, index] = line

# Keep the original ground-state IDs. Never renumber isomers to fill gaps.
keys = sorted(base.keys() | live.keys(), key=lambda k: (bool(k[2]), k))
ids = {key:i for i,key in enumerate(keys)}
ta180m = (73,107,1)

def level(key):
    if not key[2]:
        return 0, None, ''
    if key == ta180m:
        # Direct JYFLTRAP measurement (2022), see docs/data.md.
        return 76.79, '0.55', ''
    x = base[key]
    value = x[42:54].strip()
    flags = x[67:69].strip() + ('#' if '#' in value else '')
    energy = float(value.rstrip('#'))
    # Zero or negative central values can occur for uncertain orderings.
    return energy if energy > 0 else None, x[54:65].strip().rstrip('#') or None, flags

levels = {key:level(key) for key in keys}
isomers = {}
for z, neutron, index in keys:
    if index:
        ground = z, neutron, 0
        assert ground in ids
        isomers.setdefault(ground, []).append((z, neutron, index))

year = 365.25 * 86400
units = {'s':1, 'm':60, 'h':3600, 'd':86400, 'y':year}
units.update({p+'s':10**(-3*i) for i,p in enumerate('munpfazy',1)})
units.update({p+'y':year*10**(3*i) for i,p in enumerate('kMGTPEZY',1)})

def lifetime(key):
    x = base.get(key)
    if x:
        val, unit = x[69:78].strip(), x[78:80].strip()
        if val == 'stbl':
            return 'stable', 'Observationally stable' if key == ta180m else 'Stable'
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
for (z, neutron, _), row in live.items():
    if row['me_systematics']=='N' and row['massexcess'] and z >= 6:
        modes[str(z+neutron)+elements[z]['symbol']] = (-z,-neutron,float(row['massexcess']))

def excess(key):
    if key[2]:
        ground = excess((*key[:2], 0))
        excitation = measured_energy(key)
        if ground is not None and excitation is not None:
            return ground + excitation
        return None
    row = live.get(key,{})
    if row.get('me_systematics') == 'N' and row['massexcess']:
        return float(row['massexcess'])
    if key in base:
        val = base[key][18:31].strip()
        if val and '#' not in val:
            return float(val)

def measured_energy(key):
    energy, _, flags = levels[key]
    return None if '#' in flags or '*' in flags else energy

def binding_per_nucleon(key):
    # LiveChart already divides by A, and reports keV for the ground state.
    z, neutron, _ = key
    ground = live.get((z, neutron, 0), {})
    excitation, _, flags = levels[key]
    if not ground.get('binding') or excitation is None or '*' in flags:
        return None, False
    kev = float(ground['binding']) - excitation / (z + neutron)
    return round(kev / 1000, 8), ground['me_systematics'] == 'Y' or '#' in flags

def energy(parent, daughter, cost=0):
    if parent[:2] == daughter[:2]:
        # The common ground-state mass cancels, even when unknown.
        a, b = measured_energy(parent), measured_energy(daughter)
        if a is not None and b is not None and a > b:
            return round(a-b, 6)
        return None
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
        op = op if op in '<>' else '≈' if op == '~' or est else ''
        yield ('B+' if code == 'EC+B+' else code), None if value == '?' else float(value), op

# Cumulative feeding after prompt cascades. These replace inclusive totals,
# never add to them. See docs/data.md for the sources of these examples.
feeding = {
    ((42,57,0), 'B-'): [(1,87.6), (0,12.4)],      # Mo-99 → Tc-99
    ((55,82,0), 'B-'): [(1,94.57), (0,5.43)],     # Cs-137 → Ba-137
    ((73,107,2), 'IT'): [(1,100)],                # Ta-180m2 → 9− band
}

def matches_level(key, kev, seconds):
    # Isomer numbers can differ between evaluations. Require agreement in
    # energy AND lifetime as well, and reject uncertain level assignments.
    if key not in levels or levels[key][2] or levels[key][0] is None:
        return False
    t, _ = lifetime(key)
    if not isclose(levels[key][0], float(kev), rel_tol=.005, abs_tol=.5):
        return False
    if t == 'stable':
        return float(seconds) == 0
    return t is not None and isclose(t,float(seconds),rel_tol=.15)

endf = defaultdict(list)
with (RAW/'endf-feeding.csv').open(encoding='utf8') as stream:
    for x in csv.DictReader(stream):
        z, neutron = int(x['z']),int(x['a'])-int(x['z'])
        parent = z,neutron,int(x['m'])
        mode = {'1':'B-', '2':'B+', '3':'IT', '4':'A'}[x['mode']]
        dz,dn,_ = modes.get(mode,(0,0,0))
        target = z+dz,neutron+dn,int(x['final_m'])
        valid = (matches_level(parent,x['keV'],x['seconds']) and
                 matches_level(target,x['final_keV'],x['final_seconds']))
        endf[parent,mode].append((target,float(x['fraction']),valid))

def final_states(key,mode,pct,op):
    if pct is None or op in ('<','>'):
        return
    dz,dn,cost = modes.get(mode,(0,0,0))
    if (key,mode) in feeding:
        assert sum(v for _,v in feeding[key,mode]) == pct
        for index,share in feeding[key,mode]:
            target = key[0]+dz,key[1]+dn,index
            yield [mode,ids[target],share,energy(key,target,cost),'≈','cascade']
        return
    entries = endf.get((key,'B+' if mode=='EC' else mode))
    if not entries or not all(valid for _,_,valid in entries):
        return
    total = sum(weight for _,weight,_ in entries)
    if not isclose(total,pct/100,rel_tol=.1):
        return
    # Take only the conditional distribution over daughter states. Retain
    # the NUBASE total and reject the whole split on a failed match.
    for target,weight,_ in sorted(entries,key=lambda item:-item[1]):
        share = float(f'{pct*weight/total:.5g}')
        q = energy(key,target,cost)
        code = 'EC' if mode=='B+' and q and q<=1021.9979 else mode
        yield [code,ids[target],share,q,'≈','endf']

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
        # ENDF groups EC and positron emission. Never apply the combined
        # split to only one of two individually reported components.
        separate = mode=='EC' and ('B+' in codes or 'e+' in codes)
        resolved = list(final_states(key,mode,pct,op)) if not note and not separate else []
        if resolved:
            yield from resolved
            continue
        to, q = None, None
        if mode == 'IT':
            ground = (*key[:2],0)
            # NUBASE gives total IT, not individual gamma rays or final
            # levels. Only resolve a unique lowest isomer to ground.
            if key[2] == 1 and '*' not in levels[key][2]:
                to, q = ids[ground], energy(key,ground)
            else:
                note = 'unresolved'
        if mode in modes:
            dz, dn, cost = modes[mode]
            daughter = key[0]+dz,key[1]+dn,0
            to = ids.get(daughter)
            q = energy(key,daughter,cost)
            if mode == 'B+' and q and q <= 1021.9979:
                mode = 'EC'
        yield [mode,to,pct,q,op,note]

rows = []
for key in keys:
    z, neutron, index = key
    sec,label = lifetime(key)
    row = live.get(key,{})
    abundance = row.get('abundance') or None
    if key == ta180m:
        abundance = re.search(r'IS=([\d.]+)', base[key][119:])[1]
    spin = base[key][88:102].split('T=')[0].strip().replace('*','') if key in base else row['jp']
    rows.append([z,neutron,sec,label,abundance,key not in base,list(branches(key)),
                 index,spin,*levels[key],*binding_per_nucleon(key)])

def check(symbol, mass, code, daughter, probability, keV):
    z = next(i for i,e in enumerate(elements) if e and e['symbol']==symbol)
    row = rows[ids[z,mass-z,0]]
    edge = next(b for b in row[6] if b[0]==code)
    dz,dn = rows[edge[1]][:2]
    assert elements[dz]['symbol']+str(dz+dn)==daughter and edge[2]==probability and abs(edge[3]-keV)<0.1
    print(symbol,mass,code,daughter,edge[2],'%',edge[3],'keV')

check('K',40,'B-','Ca40',89.28,1310.9)
check('K',40,'B+','Ar40',10.72,1504.4)
check('U',238,'A','Th234',100,4269.9)
check('Na',22,'e+','Ne22',90.57,1821.33)
check('Na',22,'EC','Ne22',9.43,2843.325)
check('Li',9,'B-','Be9',49.5,13606.5)
assert all(to is None for r in rows for mode,to,*_ in r[6] if 'SF' in mode)
assert all(0<=pct<=100 for r in rows for _,_,pct,*_ in r[6] if pct is not None)
print(sum(bool(r[7]) for r in rows), 'isomers in',len(isomers),'nuclides')
print(sum(edge[5]=='endf' for r in rows for edge in r[6]),'ENDF state branches')
print(len(rows),'records,',sum(r[2]=='stable' for r in rows),'stable')
sources['endf-feeding.csv'] = 'https://www.nndc.bnl.gov/endf-b8.0/zips/ENDF-B-VIII.0_decay.zip'
(ROOT/'public/data.json').write_text(json.dumps(dict(elements=elements,rows=rows,sources=sources),
    ensure_ascii=False,separators=(',',':')),encoding='utf8')
