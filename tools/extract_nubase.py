"""Recover the observation markers lost in nubase_1.mas26 (see docs/data.md).

Only regenerating this small extract requires pdfplumber and the article.
Verify the entire decay column, including uncertainties, before writing.
"""
import csv
import hashlib
import re
import sys
from pathlib import Path

import pdfplumber

RAW = Path(__file__).resolve().parents[1] / 'raw'
PDF_SHA256 = '3b844750b4e3c40eb6bbe5e2871c8377b1e82e7b55c7bec43beb435e78e6dccc'


def fields(page):
    # Table I, pages 22–206. Group superscripts with their baseline. The
    # asterisk to the left of the nuclide identifies a footnote, not a row.
    rows = []
    for char in sorted(page.chars, key=lambda c: c['top']):
        y = char['top']
        if y < 135:
            continue
        if not rows or y - rows[-1][0] > 4:
            rows.append((y, []))
        rows[-1][1].append((char['x0'], char['text']))
    for _, chars in rows:
        def column(left, right):
            return ''.join(c for x, c in sorted(chars) if left <= x < right)
        yield column(0, 75), column(75, 413), column(413, 559)


def table(pdf):
    rows = []
    for page in pdf.pages[21:]:
        for label, properties, decay in fields(page):
            if re.fullmatch(r'\d+[a-zA-Z]+', label):
                rows.append([page.page_number, label, decay])
            elif not label and not properties and decay:
                rows[-1][2] += decay  # wrapped branch list
        page.close()
    # Fourteen additional x records appear only in the printed table.
    return [row for row in rows if not re.search(r'(Rb|Cs|Fr)x$', row[1])]


def differences(rows):
    convert = str.maketrans({'β':'B', 'α':'A', 'ε':'EC', '−':'-', '≈':'~'})
    lines = RAW.joinpath('nubase_1.mas26').read_text(encoding='ascii').splitlines()
    records = (line for line in lines if not line.startswith('#'))
    for line, (page, label, decay) in zip(records, rows, strict=True):
        if label != line[11:17].replace(' ', ''):
            raise ValueError(f'Page {page}: {label} does not match {line[:17]}')
        ascii_modes = line[119:].replace(' ', '').split(';')
        printed_modes = decay.translate(convert).split(';')
        for ascii_mode, printed in zip(ascii_modes, printed_modes, strict=True):
            if printed == ascii_mode:
                continue
            match = re.fullmatch(r'([\w+-]+)(=?\?)', printed)
            if not match or not re.fullmatch(re.escape(match[1]) + r'[=~<>]\d.*', ascii_mode):
                raise ValueError(f'Page {page}: {label} {ascii_mode} vs {printed}')
            yield int(line[4:7]), int(line[:3]), int(line[7]), match[1], match[2], page


article = Path(sys.argv[1])
if hashlib.sha256(article.read_bytes()).hexdigest() != PDF_SHA256:
    raise ValueError('Expected the AMDC copy of Kondev et al. (2026), 120001')
with pdfplumber.open(article) as pdf:
    changes = list(differences(table(pdf)))
with (RAW / 'nubase-markers.csv').open('w', encoding='ascii', newline='') as stream:
    writer = csv.writer(stream, lineterminator='\n')
    writer.writerow(['z', 'a', 'm', 'mode', 'printed', 'page'])
    writer.writerows(changes)
