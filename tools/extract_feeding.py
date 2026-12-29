"""Extract isomer feeding from the NNDC ENDF/B-VIII.0 decay ZIP (see docs/data.md)."""
import csv
import hashlib
import re
import sys
from collections import defaultdict
from pathlib import Path
from zipfile import ZipFile

archive = Path(sys.argv[1])
if hashlib.sha256(archive.read_bytes()).hexdigest() != '9087395f6d74fe35b47bb4c8b37ef53b44e67569196c933f835a53cdf8d03d5e':
    raise ValueError('Expected the original ENDF/B-VIII.0_decay.zip')

def fields(line):
    # ENDF-6 uses six 11-character fields with implicit exponent markers.
    return [float(re.sub(r'(?<=\d)([+-])', r'e\1',line[i:i+11].strip()))
            for i in range(0,66,11)]

states = {}
branches = defaultdict(list)
with ZipFile(archive) as library:
    for name in sorted(library.namelist()):
        if not name.endswith('.endf'):
            continue
        lines = library.read(name).decode('latin-1').splitlines()
        # MF=1 MT=451 gives excitation in eV. MF=8 MT=457 gives the
        # half-life in seconds, mean radiation energies, then decay modes.
        start = next(i for i,x in enumerate(lines) if x[70:75]==' 8457')
        za, _, _, index, stable, _ = fields(lines[start])
        z, a = divmod(int(za),1000)
        key = z,a,int(index)
        t, _, _, _, count, _ = fields(lines[start+1])
        states[key] = (round(fields(lines[2])[0]/1000,8), t)
        if stable:
            continue
        header = start + 2 + (int(count)+5)//6
        modes = int(fields(lines[header])[-1])
        for x in lines[header+1:header+1+modes]:
            mode, final, _, _, fraction, _ = fields(x)
            if mode in (1,2,3,4) and fraction>0:
                branches[key,int(mode)].append((int(final),fraction))

output = Path(__file__).resolve().parents[1]/'raw/endf-feeding.csv'
with output.open('w',encoding='utf8',newline='') as stream:
    writer = csv.writer(stream,lineterminator='\n')
    writer.writerow(['z','a','m','keV','seconds','mode','final_m','final_keV','final_seconds','fraction'])
    for (parent,mode),products in sorted(branches.items()):
        z,a,m = parent
        if not any(i for i,_ in products) and not (mode==3 and m>1):
            continue
        dz,da = {1:(1,0),2:(-1,0),3:(0,0),4:(-2,-4)}[mode]
        for index,fraction in products:
            child = z+dz,a+da,index
            writer.writerow([*parent,*states[parent],mode,index,*states[child],fraction])
