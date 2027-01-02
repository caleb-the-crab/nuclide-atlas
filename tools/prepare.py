"""Build the browser dataset using only the Python 3 standard library."""
import csv
import json
import re
from collections import defaultdict
from decimal import Decimal, ROUND_CEILING, ROUND_FLOOR, ROUND_HALF_UP
from math import isclose
from pathlib import Path
from urllib.request import Request, urlopen
from nubase import SOURCES, masses, match_years, read_states

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / 'raw'
RAW.mkdir(exist_ok=True)
sources = {
    'nubase_1.mas26': SOURCES['nubase_1.mas26'],
    'mass_1.mas26': SOURCES['mass_1.mas26'],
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
sources.update(SOURCES)
ame = masses()
base, reported, discoveries, candidates, possible = read_states()

# Ground states first. Never renumber isomers to fill gaps.
keys = sorted(base, key=lambda k: (bool(k[2]), k))
ids = {key:i for i,key in enumerate(keys)}
ta180m = (73,107,1)

def level(key):
    if not key[2]:
        return 0, None, ''
    x = base[key]
    value = x[42:54].strip()
    flags = x[67:69].strip() + ('#' if '#' in value else '')
    energy = float(value.rstrip('#'))
    # Zero or negative central values can occur for uncertain orderings.
    uncertainty = x[54:65].strip().rstrip('#')
    # A truncated uncertainty (notably Th-229m) is not zero uncertainty.
    return energy if energy > 0 else None, uncertainty if uncertainty and float(uncertainty) else None, flags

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
    x = base[key]
    val, unit = x[69:78].strip(), x[78:80].strip()
    if val == 'stbl':
        return 'stable', 'Observationally stable' if key == ta180m else 'Stable'
    if unit:
        number = float(val.strip('~<>#'))
        display_unit = unit.replace('us','µs').replace('y','yr') if unit != 'ys' else unit
        if unit == 'm':
            display_unit = 'min'
        label = val.replace('#','').replace('~','≈') + ' ' + display_unit
        return float(f'{number*units[unit]:.15g}'), label + (' (est.)' if '#' in val else '')
    row = live.get(key, {})
    if row.get('half_life_sec'):
        seconds = float(row['half_life_sec'])
        op = {'LT':'<','GT':'>','AP':'≈','GE':'≥','LE':'≤','':''}[row['operator_hl']]
        # Widths have inverse limits when converted to times.
        if 'eV' in row['unit_hl']:
            op = op.translate(str.maketrans('<>≤≥','><≥≤'))
        return seconds, f'{op}{seconds:.4g} s (IAEA)'
    return None, 'Unknown'

def lifetime_detail(key):
    # dT (cols 82–88) is absolute, in the unit of T. It can instead
    # carry a separate experimental bound, with a unit of its own.
    dt = base[key][81:88].strip()
    if dt.startswith(('<', '>')):
        match = re.fullmatch(r'([<>][\d.]+)([a-zA-Z]+)', dt)
        bound, unit = match.groups()
        detail = {'limit': bound + ' ' + unit.replace('us','µs').replace('y','yr')}
        if lifetime(key)[0] == 'stable':
            label = base[key][11:17].replace(' ', '')
            # The first mode in the decay column need not be the search
            # giving the limit. See Table I comments and docs/data.md.
            channels = {
                '142Ce':'A', '146Nd':'A', '148Nd':'A', '153Eu':'A',
                '156Dy':'A', '162Er':'A', '168Yb':'A', '170Er':'2B-',
                '176Yb':'2B-', '180Tam':'combined', '186W':'2B-',
                '192Os':'A', '192Pt':'A', '198Pt':'A',
            }
            modes = reported[key] + possible[key]
            detail['channel'] = modes[0].mode if len(modes)==1 else channels[label]
        return detail
    if dt:
        if not re.fullmatch(r'\d+(?:\.\d+)?#?', dt):
            raise ValueError((key, dt))
        return dt
    if not base[key][69:78].strip() and live.get(key, {}).get('unc_hls'):
        # F-13: use LiveChart's own converted time error, not its MeV width.
        return live[key]['unc_hls']
    return None

discoveries.update(match_years(isomers, candidates, lifetime, units))

# Each entry is (change in Z, change in N, emitted neutral atomic masses
# expressed as mass excess in keV). Use the same AME release on both sides.
n, h, he = ame[0,1].excess, ame[1,0].excess, ame[2,2].excess
modes = {'A':(-2,-2,he), 'B-':(1,-1,0), 'B+':(-1,1,0), 'EC':(-1,1,0),
         'e+':(-1,1,1021.9979), '2B-':(2,-2,0), '2B+':(-2,2,0),
         'B-A':(-1,-3,he), 'B+A':(-3,-1,he), 'B-p':(0,-1,h),
         'B-d':(0,-2,ame[1,1].excess), 'B-t':(0,-3,ame[1,2].excess), 'B+pA':(-4,-1,h+he)}
for i in range(1,5):
    prefix = str(i) if i > 1 else ''
    modes[prefix+'n'] = (0,-i,n*i)
    modes[prefix+'p'] = (-i,0,h*i)
    modes['B-'+prefix+'n'] = (1,-1-i,n*i)
    modes['B+'+prefix+'p'] = (-1-i,1,h*i)
for (z, neutron), mass in ame.items():
    if mass.excess is not None and z >= 6:
        modes[str(z+neutron)+elements[z]['symbol']] = (-z,-neutron,mass.excess)

def excess(key):
    if key[2]:
        ground = excess((*key[:2], 0))
        excitation = measured_energy(key)
        if ground is not None and excitation is not None:
            return ground + excitation
        return None
    mass = ame.get(key[:2])
    return mass.excess if mass else None

def measured_energy(key):
    energy, _, flags = levels[key]
    return None if '#' in flags or '*' in flags else energy

def binding_per_nucleon(key):
    z, neutron, _ = key
    ground = ame.get((z, neutron))
    excitation, _, flags = levels[key]
    if not ground or excitation is None or '*' in flags:
        return None, False
    kev = ground.binding - excitation / (z + neutron)
    return round(kev / 1000, 8), ground.estimated or '#' in flags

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

# Cumulative feeding after prompt cascades. These replace inclusive totals,
# never add to them. See docs/data.md for the sources of these examples.
feeding = {
    ((42,51,0), 'EC'): [(1,95.7), (0,4.3)],        # Mo-93 → Nb-93 (21Ka50)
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
    # Table I pp. 70, 184. The Tc-94m average includes the old 76 keV
    # measurement. Pa-234m retains the same 1.159 min lifetime.
    revised = (key, float(kev), levels[key][0], base[key][88:102].strip()) in {
        ((43,51,1), 76.0, 74.9, '(2)+'),
        ((91,143,1), 78.9, 76.5, '(0-)'),
    }
    if not revised and not isclose(levels[key][0], float(kev), rel_tol=.005, abs_tol=.5):
        return False
    if t == 'stable':
        return float(seconds) == 0
    # Table I p. 86 identifies the former 441 Ty and revised 523 Ty
    # measurements as the same In-115 ground state.
    if key == (49,66,0) and float(seconds) == 1.39169e22 and t == 523*units['Ty']:
        return True
    return t is not None and isclose(t,float(seconds),rel_tol=.15)

def endf_level(z, neutron, index, kev, seconds):
    ground = z, neutron, 0
    # ENDF and NUBASE count different sets of isomers. Match within the
    # same type, requiring a unique energy AND lifetime match even if the
    # indices agree. An unmatched daughter invalidates the entire split.
    family = isomers.get(ground, []) if int(index) else [ground]
    matches = [k for k in family if matches_level(k, kev, seconds)]
    return matches[0] if len(matches) == 1 else None

endf = defaultdict(list)
with (RAW/'endf-feeding.csv').open(encoding='utf8') as stream:
    for x in csv.DictReader(stream):
        z, neutron = int(x['z']),int(x['a'])-int(x['z'])
        parent = endf_level(z,neutron,x['m'],x['keV'],x['seconds'])
        # ENSDF 60Co, Fe-60 beta decay (2012), p. 1: 0+ ground parent,
        # 100% to 58.603 keV. Only this older ENDF parent lifetime is
        # superseded. Still require agreement on the daughter and total.
        if (z, neutron, x['m'], x['mode'], float(x['keV']), float(x['seconds'])) == (
                26, 34, '0', '1', 0, 47336400000000):
            parent = (26,34,0)
            assert base[parent][88:102].strip() == '0+' and lifetime(parent)[0] == 2.60*units['My']
        if parent is None:
            continue
        mode = {'1':'B-', '2':'B+', '3':'IT', '4':'A'}[x['mode']]
        dz,dn,_ = modes.get(mode,(0,0,0))
        target = endf_level(z+dz,neutron+dn,x['final_m'],x['final_keV'],x['final_seconds'])
        endf[parent,mode].append((target,float(x['fraction'])))

def final_states(key,mode,pct,op):
    if pct is None or op in ('<','>'):
        return
    dz,dn,cost = modes.get(mode,(0,0,0))
    split = re.search(r'(?:^|;)' + re.escape(mode) + r'[^;]*\[gs=([\d.]+),m=([\d.]+)\]',base[key][119:])
    if split:
        # The m entry alone cannot select between multiple lower isomers
        # (Nb-90m4). Fall through to independent ENDF matching in that case.
        ground = key[0]+dz,key[1]+dn,0
        possible = [k for k in isomers.get(ground,[]) if mode!='IT' or k[2]<key[2]]
        gs, m = map(float,split.groups())
        if not isclose(gs+m,pct):
            raise ValueError(f'Inconsistent NUBASE feeding for {key}')
        if not m or len(possible)==1:
            if gs:
                yield [mode,ids[ground],gs,energy(key,ground,cost),op,'nubase']
            if m:
                target = possible[0]
                yield [mode,ids[target],m,energy(key,target,cost),op,'nubase']
            return
    if (key,mode) in feeding:
        assert sum(v for _,v in feeding[key,mode]) == pct
        for index,share in feeding[key,mode]:
            target = key[0]+dz,key[1]+dn,index
            yield [mode,ids[target],share,energy(key,target,cost),'≈','cascade']
        return
    entries = endf.get((key,'B+' if mode=='EC' else mode))
    if not entries or any(target is None for target,_ in entries):
        return
    total = sum(weight for _,weight in entries)
    if not isclose(total,pct/100,rel_tol=.1):
        return
    # Take only the conditional distribution over daughter states. Retain
    # the NUBASE total and reject the whole split on a failed match.
    for target,weight in sorted(entries,key=lambda item:-item[1]):
        # Keep the input precision through the cutoff comparison. Five
        # significant digits used to promote Cd-115's 99.99993% to 100%.
        share = float(f'{pct*weight/total:.12g}')
        q = energy(key,target,cost)
        code = 'EC' if mode=='B+' and q and q<=1021.9979 else mode
        yield [code,ids[target],share,q,'≈','endf']

captures = {(36,42,0), (54,70,0), (56,74,0)}

def possibilities(key):
    for b in possible[key]:
        if key in captures and b.mode == '2B+':
            continue
        yield [b.mode, b.source] if b.source else [b.mode]

def overlapping(key, edges):
    # Some inclusive totals leave no positive residual (e.g. Ni-48).
    # Separated EC and positron components can also overlap delayed
    # branches. Keep these measurements without adding another route.
    for item in reported[key]:
        if item.mode not in ('B-', 'B+', 'e+', 'EC') or not item.source.get('unc'):
            continue
        if not any(e[0] == item.mode or (item.mode == 'B+' and e[0] == 'EC') for e in edges):
            yield [item.mode, item.source]

def residual(total, contributions):
    # Do arithmetic before rounding. Match the coarsest decimal place in
    # the inputs, ignoring a nominal 100% normalization. Do not combine
    # errors without covariance information, or round a small share away.
    terms = [Decimal(b.source['value']) for b in contributions]
    original = Decimal(total.source['value'])
    value = original - sum(terms)
    if original != 100 or 'unc' in total.source:
        terms.append(original)
    place = max(x.as_tuple().exponent for x in terms)
    # Never strengthen a bound by rounding inwards (e.g. Y-97m).
    rounding = {'>': ROUND_FLOOR, '<': ROUND_CEILING}.get(total.op, ROUND_HALF_UP)
    rounded = value.quantize(Decimal(1).scaleb(min(place, value.adjusted())), rounding=rounding)
    return float(value), str(rounded)

def branches(key):
    # Table I lists the broad 2β+ channel as possible, but specifically
    # reports double capture in the half-life notes (pp. 58, 95, 101).
    # No branching ratio follows from a partial half-life.
    if key in captures:
        dz, dn, cost = modes['2B+']
        daughter = key[0]+dz,key[1]+dn,0
        yield ['2B+',ids[daughter],None,energy(key,daughter,cost),'','capture',False]
    items = reported[key]
    codes = {item.mode for item in items}
    has_delayed = any(m.startswith('B+') and m!='B+' for m in codes)
    for item in items:
        mode, pct, op, inferred = item.mode, item.pct, item.op, item.inferred
        source = item.source.copy()
        if pct == 0:
            continue
        if mode == 'B+' and {'EC','e+'} <= codes and not has_delayed:
            continue  # individually measured components replace their sum
        if mode in ('e+','EC') and 'B+' in codes and has_delayed and op not in ('<','>'):
            continue  # cannot apportion delayed emission between these components
        note = ''
        if mode in ('B-','B+'):
            delayed = [b for b in items if b.mode.startswith(mode) and b.mode!=mode]
            if key == (8,5,0):
                # O-13: the reported 11.2% already includes the breakup
                # events (100% minus ground feeding, Table I p. 24).
                delayed = [b for b in delayed if b.mode!='B+3Ap']
            if delayed:
                # Zero-valued entries don't make routes, but a limit such
                # as Fe-68 B-n>0 is still relevant to the inclusive total.
                for b in delayed:
                    if b.pct == 0:
                        source['zero'] = [b.mode, b.source]
                if pct is not None and all(
                        b.pct is not None and b.op not in ('<','>') for b in delayed):
                    pct, source['display'] = residual(item, delayed)
                    if pct <= 0:
                        continue
                    op, note = op if op in ('<','>') else '≈', 'residual'
                else:
                    # Exclusive daughter intensity is indeterminate.
                    note = 'inclusive ' + (op+f'{pct:g}%' if pct is not None else 'unknown')
                    pct, op = None, ''
            if pct is not None and op not in ('<','>') and any(
                    b.mode.startswith(mode) and b.mode != mode for b in possible[key]):
                source['conditional'] = True
        if key == (8,5,0) and mode == 'B+p':
            pct, source['display'] = residual(item, [b for b in items if b.mode=='B+3Ap'])
            op, note = '≈', 'breakup'
        # ENDF groups EC and positron emission. Never apply the combined
        # split to only one of two individually reported components.
        separate = mode=='EC' and ('B+' in codes or 'e+' in codes)
        resolved = list(final_states(key,mode,pct,op)) if not note and not separate and not inferred else []
        if resolved:
            for edge in resolved:
                yield [*edge,False,source]
            continue
        to, q = None, None
        if mode in ('IT','2G'):
            ground = (*key[:2],0)
            # NUBASE gives total IT, not individual gamma rays or final
            # levels. Only resolve a unique lowest isomer to ground.
            if key[2] == 1 and levels[key][0] and '*' not in levels[key][2]:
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
        edge = [mode,to,pct,q,op,note,inferred]
        # The many plain 100% and unknown entries need no duplicate value.
        if source and (source != {'value':'100'} or note.startswith('inclusive ')):
            edge.append(source)
        yield edge

def provenance(key, edges):
    """Retain source qualifiers without changing the numerical record or graph."""
    raw = base[key]
    info = {}
    if not key[2]:
        mass = ame.get(key[:2])
        if not mass or mass.excess is None:
            info['mass'] = 'estimated' if mass else 'missing'
        if not raw[69:80].strip() and live.get(key, {}).get('half_life_sec'):
            info['liveTime'] = live[key]['half_life_sec']
    else:
        # Keep trailing zeros, nonpositive values and uncertainty flags for inspection.
        original = raw[42:54].strip(), raw[54:65].strip()
        value, unc, flags = levels[key]
        if original != (str(value) + ('#' if '#' in flags else ''), unc or ''):
            info['level'] = original
    if '#' in raw[69:78]:
        info['estimatedTime'] = True
    if '*' in raw[88:102].split('T=')[0]:
        info['measuredSpin'] = True
    abundance = re.search(r'IS=([\d.]+ +\d+)', raw[119:])
    if abundance:
        info['is'] = abundance[1]
    if any(e[0] == 'EC' for e in edges) and not any(b.mode == 'EC' for b in reported[key]):
        info['combinedCapture'] = True
    return info

properties = {}
rows = []
for key in keys:
    z, neutron, index = key
    sec,label = lifetime(key)
    match = re.search(r'IS=([\d.]+)', base[key][119:])
    abundance = match[1] if match else None
    spin = base[key][88:102].split('T=')[0].strip().replace('*','')
    row = [z,neutron,sec,label,abundance,discoveries.get(key),list(branches(key)),
           index,spin,*levels[key],*binding_per_nucleon(key),lifetime_detail(key)]
    options = list(possibilities(key))
    totals = list(overlapping(key, row[6]))
    if options or totals:
        row.append(options or None)
    if totals:
        row.append(totals)
    info = provenance(key, row[6])
    if info:
        properties[ids[key]] = info
    rows.append(row)

def check(symbol, mass, code, daughter, probability, keV):
    z = next(i for i,e in enumerate(elements) if e and e['symbol']==symbol)
    row = rows[ids[z,mass-z,0]]
    edge = next(b for b in row[6] if b[0]==code)
    dz,dn = rows[edge[1]][:2]
    assert elements[dz]['symbol']+str(dz+dn)==daughter and edge[2]==probability and abs(edge[3]-keV)<0.1
    print(symbol,mass,code,daughter,edge[2],'%',edge[3],'keV')

check('K',40,'B-','Ca40',89.59,1310.9)
check('K',40,'EC','Ar40',10.41,1504.4)
check('U',238,'A','Th234',100,4269.9)
check('Na',22,'e+','Ne22',90.33,1821.33)
check('Na',22,'EC','Ne22',9.67,2843.33)
check('Ar',30,'2p','S28',100,2420)
check('Li',9,'B-','Be9',49.5,13606.5)
assert all(to is None for r in rows for mode,to,*_ in r[6] if 'SF' in mode)
assert all(0<=pct<=100 for r in rows for _,_,pct,*_ in r[6] if pct is not None)
assert [(key,b[0]) for key,r in zip(keys,rows) if r[2]=='stable' for b in r[6]] == [((52,71,0),'EC')]
assert rows[ids[90,144,0]][6][0][1] == ids[91,143,1]
print(sum(not r[7] for r in rows),'ground states,',sum(r[5] is not None for r in rows),'discovery years')
print(sum(bool(r[7]) for r in rows), 'isomers in',len(isomers),'nuclides')
mapped = [b for r in rows for b in r[6] if b[1] is not None and b[4] not in ('<','>')]
print(len(mapped),'mapped paths,',sum(b[6] for b in mapped),'with inferred intensities')
print(sum(edge[5]=='endf' for r in rows for edge in r[6]),'ENDF state branches')
print(len(rows),'records,',sum(r[2]=='stable' for r in rows),'stable')
sources['endf-feeding.csv'] = 'https://www.nndc.bnl.gov/endf-b8.0/zips/ENDF-B-VIII.0_decay.zip'
sources['Fe-60'] = 'https://www.nndc.bnl.gov/ensnds/60/Co/beta_decay.pdf'
(ROOT/'public/data.json').write_text(json.dumps(dict(elements=elements,rows=rows,sources=sources,properties=properties),
    ensure_ascii=False,separators=(',',':')),encoding='utf8')
