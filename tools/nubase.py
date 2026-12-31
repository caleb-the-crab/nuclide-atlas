"""Read the pinned 2026 evaluations and their observation/discovery cross-checks."""
import csv
import hashlib
import re
from collections import defaultdict
from decimal import Decimal
from math import isclose
from pathlib import Path
from typing import NamedTuple

RAW = Path(__file__).resolve().parents[1] / 'raw'
AMDC = 'https://amdc.impcas.ac.cn/masstables/Ame2026/'
FRIB = 'https://people.frib.msu.edu/~chenj/isotope-discovery/'
SOURCES = {
    'nubase_1.mas26': AMDC + 'nubase_1.mas26',
    'mass_1.mas26': AMDC + 'mass_1.mas26',
    'nubase-markers.csv': AMDC + 'Kondev_2026_Chinese_Phys._C_50_120001.pdf',
    'isotopeDiscovery': FRIB + 'archived/IsotopeDiscoveryMap-202610.json',
    'isomerDiscovery': FRIB + 'isomers/archived/IsomerDiscoveryMap-202607.json',
}

# The marker file is a delta. A truncated file or a different ASCII release
# would silently promote unobserved branches to measured percentages.
DIGESTS = {
    'nubase_1.mas26': 'ba2a259fac030247542495f1c76b5c69f78e998e9a8ada517d66afb5f6a0ece5',
    'mass_1.mas26': '475e2b8e092ccb12855a2e0f56e51bbc72af797aaa385f173ad5afb4ec0ebe45',
    'nubase-markers.csv': '9bdb4f588f6f41dbc30ad0994ce6ce01a894d5da61c8c3e98d23ab62319933e6',
    'discovery.csv': '1a84e12d352c13577fb74860df604d026f037e2b85d3d8eda19785b943e554ca',
}


def snapshot(filename):
    data = (RAW / filename).read_bytes().replace(b'\r\n', b'\n')
    if hashlib.sha256(data).hexdigest() != DIGESTS[filename]:
        raise ValueError(f'Unexpected {filename}. Check the matching extracts in docs/data.md')
    return data.decode('ascii').splitlines()


class Mass(NamedTuple):
    excess: float | None
    binding: float
    estimated: bool


def masses():
    result = {}
    for line in snapshot('mass_1.mas26')[36:]:
        n, z, a = int(line[4:9]), int(line[9:14]), int(line[14:19])
        if a != n + z or (z, n) in result:
            raise ValueError(line)
        me, binding = line[28:42], line[54:67]
        # In AME, # replaces the decimal point. Keep estimated binding
        # energies for the colour scale, never estimated masses for Q.
        result[z, n] = Mass(None if '#' in me else float(me),
                            float(binding.replace('#', '.')), '#' in binding)
    return result


class Branch(NamedTuple):
    mode: str
    pct: float | None
    op: str
    inferred: bool
    source: dict
    possible: bool


def absolute_error(value, digits):
    # Table I uses ENSDF last-place errors for intensities only. Decimal
    # retains the scale of 52.0 and includes the exponent of 5.45e-5.
    return str(Decimal(digits).scaleb(Decimal(value).as_tuple().exponent))


def evidence(line, markers):
    for part in line[119:].split(';'):
        part = part.strip()
        if not part or part.startswith('IS='):
            continue
        match = re.fullmatch(
            r'([\w+-]+)\s*([=~<>]?)\s*(\?|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)(#?)'
            r'(?:\s+(?:\+(\d+)-(\d+)|(\d+)))?(?:\[gs=[\d.]+,m=[\d.]+\])?', part)
        if not match:
            raise ValueError(part)
        code, op, value, est, plus, minus, digits = match.groups()
        marker, page = markers.get(code, (op + value if value == '?' else '', None))
        inferred = marker == '=?' and value != '?'
        qualifier = op if op in ('<', '>') else '≈' if op == '~' or est or inferred else ''
        source = {}
        if value != '?':
            source['value'] = value
        if digits or plus:
            source['unc'] = absolute_error(value, digits or plus)
        if minus:
            source['down'] = absolute_error(value, minus)
        if est:
            source['systematic'] = True
        if op in ('~', '<', '>'):
            source['op'] = op
        if page:
            source['page'] = page
        yield Branch(code, None if value == '?' else float(value), qualifier, inferred,
                     source, marker == '?')


def qualifying_isomer(line, branches):
    value, unit = line[69:78].strip(), line[78:80].strip()
    if value == 'stbl':
        return True
    if unit not in ('ns', 'us', 'ms', 's', 'm', 'h', 'd', 'y', 'ky', 'My'):
        return False
    if unit == 'ns':
        ns = float(value.strip('~<>#'))
        if ns < 100 or (ns == 100 and value.startswith('<')):
            return False
    # A fully extrapolated level can also have a nominal lifetime. Require
    # some non-systematic property, a reported decay or evidence in Table I.
    if any(v.strip() and '#' not in v for v in (value, line[42:54], line[88:102])):
        return True
    if branches:
        return True
    # Identification / low-spin component in the reference or notes to
    # Table I, pp. 101–102, 149–150, 160, 164–167.
    return line[11:17].replace(' ', '') in {'130Prm', '186Aum', '197Osm', '201Ptm', '203Irm', '204Aum'}


def read_states():
    years, candidates = {}, defaultdict(list)
    for row in csv.DictReader(snapshot('discovery.csv')):
        z, a, m = int(row['z']), int(row['a']), int(row['frib_m'])
        if m:
            candidates[z, a-z].append((m, row['half_life'], int(row['year'])))
        else:
            years[z, a-z, 0] = int(row['year'])
    markers = defaultdict(dict)
    for row in csv.DictReader(snapshot('nubase-markers.csv')):
        z, a, m = int(row['z']), int(row['a']), int(row['m'])
        markers[z, a-z, m][row['mode']] = row['printed'], int(row['page'])

    base, decays, possible = {}, {}, {}
    for line in snapshot('nubase_1.mas26'):
        if line.startswith('#') or line[7] not in '0123456' or 'non-exist' in line:
            continue
        z, a, m = int(line[4:7]), int(line[:3]), int(line[7])
        if (z, a-z, 0) not in years:
            continue
        key = z, a-z, m
        # Separate the two populations BEFORE testing eligibility. Neither a
        # bare ? nor its ASCII complement can validate an extrapolated level.
        entries = list(evidence(line, markers[key]))
        items = [b for b in entries if not b.possible]
        if m and not qualifying_isomer(line, items):
            continue
        base[key], decays[key] = line, items
        possible[key] = [b for b in entries if b.possible]
    return base, decays, years, candidates, possible


def match_years(isomers, candidates, lifetime, units):
    """Accept only a unique match in both directions within the isotope."""
    for (z, n, _), family in isomers.items():
        matches = defaultdict(list)
        for index, label, year in candidates[z, n]:
            if label == 'stbl':
                seconds = 'stable'
            else:
                # Do not compare bounds, interval strings or energies as times.
                match = re.fullmatch(r'([\d.]+) (\w+)', label)
                if not match or match[2] not in units:
                    continue
                seconds = float(match[1]) * units[match[2]]
            for key in family:
                t, text = lifetime(key)
                if text.startswith(('<', '>')) or '(est.)' in text:
                    continue
                if t == seconds or ('stable' not in (t, seconds) and isclose(t, seconds, rel_tol=.05)):
                    matches[key].append((index, year, seconds))
        for key, options in matches.items():
            if len(options) != 1 or sum(options[0] in v for v in matches.values()) != 1:
                continue
            index, year, seconds = options[0]
            # The discovery list and the atlas can use quite different
            # ordering. Across indices require the same quoted lifetime,
            # allowing only floating point noise from unit conversion.
            if index == key[2] or (seconds != 'stable' and isclose(lifetime(key)[0], seconds)):
                yield key, year
