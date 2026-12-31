# NUBASE2026 and AME2026 migration record

[Atlas](../README.md) · [Sources, interpretation and licences](data.md) · [Learning guide](learning-guide.md)

This release adopts the December 2026 NUBASE and AME evaluations together. The public chart follows observed processes. A separate list in the record explains energetically possible modes with no reported observation. All scientific inputs needed for ordinary builds are pinned in [raw](../raw/).

## Population and graph

| Quantity | Before this review | Reviewed snapshot |
| --- | ---: | ---: |
| Ground states | 3,443 | 3,443 |
| Isomers | 2,055 | 2,055 |
| Nuclear states | 5,498 | 5,498 |
| Nuclides with isomers | 1,396 | 1,396 |
| Stable states including Ta-180m | 251 | 251 |
| Mapped transitions | 5,736 | 5,736 |
| Limits with a known daughter, outside the graph | 62 | 62 |
| ENDF-resolved transitions | 267 | 268 |
| Isotope totals with multiple available daughter states | 2,114 | 2,113 |

The ordered state identifiers are unchanged. The inspector carries 6,599 branch entries, including limits and processes without a single mapped endpoint. These include 584 unresolved IT destinations. Filtering and folding can reduce the number of paths visible at a given moment.

## From the 2020 tables to 2026

- The new table dropped the discovery year. We use the October 2026 FRIB isotope archive for discovery evidence and the July 2026 isomer archive for uniquely matched level years. There are 5,119 discovery years, including 1,676 matched isomers. We keep the nominal 100 ns isomer rule, including its checks on extrapolations. Short-lived shape isomers below it remain excluded.
- The index belongs to the evaluation. For example, the 1,420.7 keV Sc-58 level moved from m to m3. Compare state properties before reusing an old link. [URL version 1](sharing.md) keeps exact indices. Search alone offers a choice when an unnumbered m could mean several isomers.
- The [AME2026 mass table](../raw/mass_1.mas26) supplies both sides of each Q calculation. Estimated masses do not supply Q. The 2023 LiveChart snapshot only fills the four existing missing time values. It supplies no replacement branch intensities.
- Examples of revised central values are 5,697 years for C-14, 89.59% β− and 10.41% EC for K-40, 90.33% positron emission for Na-22, 211,500 years for Tc-99 and 0.01176% abundance for Ta-180m. K-31 now reaches S-28 through Ar-30. Al-20 retains a single net 3p path. The guide covers double capture, two-photon decay and complete breakup of O-13.

## Observation and arithmetic

The [marker extractor](../tools/extract_nubase.py) checks the AMDC article digest, aligns 6,151 rows after excluding 14 print-only x records and compares each mode including numeric uncertainties. The [delta](../raw/nubase-markers.csv) restores 620 bare question marks and 253 observed but unquantified intensities across the full evaluation. Its page numbers identify the printed entries. Do not mix it with a different ASCII release.

The ASCII table assigns a complementary intensity where the printed table can show either marker. The importer separates bare `?` evidence **before** isomer eligibility, arithmetic and endpoint matching. An observed `=?` can have an inferred share or remain unknown. The graph includes 229 transitions with inferred intensities. Positive cutoffs exclude unknown shares.

| Evidence in included states | Count |
| --- | ---: |
| States with a bare marker before double-capture reconciliation | 1,391 |
| Records with Possible decay modes | 1,388 |
| Separate possibilities (1,500 in ASCII and 440 restored) | 1,940 |
| With displayed branches and at least 50% inferred outside them | 45 |
| Non-stable, only possibilities, numerical normalization | 249 |
| Non-stable, only possibilities, no numerical normalization | 80 |
| Stable with possibilities | 72 |

Kr-78, Xe-124 and Ba-130 have separate evidence for double capture in the half-life notes. Their routes have unknown intensities, without a duplicate possibility. A sole normalized 100% is never displayed as evidence for an unobserved mode. Large omitted shares and non-stable records with only possibilities open automatically. Stable records initially keep possibilities secondary.

The 346 conditional shares comprise 244 nominal 100% beta shares with unobserved delayed particles, Ra-234 with unobserved delayed fission, 99 calculated residuals, and two other numerical shares (Bi-190 and Ag-120m2). The latter two explain the difference from counting just 100% and calculated cases. Of 580 positive residual entries, 574 are mapped. Another 79 ordinary daughter shares remain unknown because of missing or bounded information. NUBASE gives intensities per 100 parents. The importer removes the overlapping O-13 breakup only once and does not create a negative Ni-48 residual.

The [quantity rules](data.md#what-do-the-asterisks-and-uncertainties-mean) keep last-digit branch errors separate from absolute time and excitation errors. Lu-176’s EC upper limit uses an uppercase exponent, `6.3E-4`, now correctly read as 0.00063%. The limit remains outside the graph.

| Uncertainty coverage | With quoted error on value or source total | Inline on displayed quantity |
| --- | ---: | ---: |
| Half-lives | 4,805 | 4,107 |
| Inspector branch rows | 2,019 | 1,717 |
| Mapped subset | 1,876 | 1,587 |

The 4,805 lifetime errors include six marked as estimates and one time converted by LiveChart. The same mode total can supply several daughter rows. Its uncertainty stays on the total when the share is split or a delayed contribution is subtracted. The counts include quoted errors on estimates and normalized shares. The inline branch rows belong to 1,269 parents. Altogether 4,312 records have at least one inline time or outgoing share uncertainty. Among mapped branches, 197 directly quoted, unqualified intensities have relative errors of at least 50%, including both asymmetric Si-23 cases. Another five approximate entries reach that threshold. A source error on an inference is never treated as a new measurement.

The 58 stable lower limits are separate from finite times. The [stability notes](data.md#what-does-a-stable-half-life-limit-mean) explain search channels, the combined Ta-180m result and the distinction between Te-123’s adopted EC entry and subsequent CUORE research.

## Daughter feeding review

The [ENDF/B-VIII.0 extract](../raw/endf-feeding.csv) contains 220 parent and mode groups. The audit grouped by ENDF Z, A, index and mode, matched both ends and compared complete group totals against NUBASE. The first applicable outcome below counts each group once. Names in this audit use the **ENDF** parent index.

| Outcome | Groups | Examples or disposition |
| --- | ---: | --- |
| Unmatched or flagged parent | 27 | Includes Mo-93, handled separately, and the cases below |
| Explicit NUBASE split takes precedence | 6 | Ne-24, In-109m2, In-114m2, In-116m2, Sb-124m2, Sb-126m2 |
| Selected cascade takes precedence | 2 | Mo-99 and Cs-137 |
| At least one unmatched daughter | 7 | Ga-81, Ru-110, Pd-101, Sn-128, Ta-178m2, U-240, Pu-246 |
| Total outside the matching tolerance | 4 | Rb-81m, Pd-111m, Pt-197m, Hg-197m |
| No eligible measured total | 5 | Tb-156m2, Lu-166m2, Po-201, At-202m2, Fr-206m2 |
| Delayed adjustment or separated EC and positron components | 9 | Ga-79, Sr-97, Zr-83, Ag-121, In-127, In-129, In-130, I-119, I-121 |
| Accepted | 160 | 268 state-specific branches |

Of the five ground parents with discordant lifetimes, **Fe-60** alone needed a new exception. The [ENSDF evaluation, pages 1–2](https://www.nndc.bnl.gov/ensnds/60/Co/beta_decay.pdf) confirms ENDF’s full feeding of Co-60m. Its 58.59 keV adopted excitation reduces the calculated Q from 237.281 to 178.691 keV. The isomer mostly returns to Co-60 by IT and also has a minor β− branch to Ni-60. Co-60 decays to Ni-60. This replaces one endpoint without adding an arrow.

Mo-93 already uses the newer dedicated measurement. Ag-119 and Pm-137 have revised ordering. The old ground lifetimes (2.1 s and 144 s) resemble the current **isomers**. Au-172 has a 4.7 ms ENDF parent against 28 ms for the adopted ground state and an inconsistent daughter set. For At-200m2 the 344 keV level is close but 7.9 s differs from 6.3 s and the extracted 44.75% fails the 89.5% IT total. These require individual evaluation before reassignment.

Other failed isomer matches are Zn-61m2, Nb-89m, Ag-116m2, Cd-123m, In-118m2, In-127m, In-128m, In-130m and m2, Pm-152m2, Tb-146m2, Tb-154m2, Ho-148m2, Ho-156m2, Ho-158m2, Ho-160m2, Ta-176m2, Ir-191m2, Tl-188m2, Bi-196m2 (two modes) and Fr-204m2. No global tolerance changed. A failed match leaves the isotope reference or an unresolved IT endpoint in place.

The conditional ENDF distribution now retains up to 12 significant digits internally instead of five. This changes 175 internal shares without changing a group total or adding a route. Two cutoffs on the 0.1% slider change membership. The 99.99993% Cd-115 share falls below 100% and the 23.89985% Er-159 share falls below 23.9%. These digits support arithmetic and filtering. They do not describe experimental precision.

## Reproduce and check

Use Python 3.10+ and Node.js 22. Install the locked dependencies once with `npm ci`. From the repository root run the following.

```sh
npm run data
npm test
npm run build
npm start
```

Repeat `npm run data` and `npm run build` and compare the two outputs byte for byte. On a clean checkout of the reviewed release, `git diff --exit-code -- public/data.json public/app.js` should be empty. See [extract regeneration](data.md#which-evaluations-and-extracts-does-the-build-use) for original archives, checksums and optional PDF tooling. Ordinary builds reuse the verified extracts.

[Scientific regressions](../test/publication.test.js) compare ordered identifiers, raw and restored markers, graph membership, uncertainty thresholds, degree of feeding resolution, charge and neutron balance, canonical links and reference cases. [Lesson tests](../test/learning.test.js) compare the prepared views, arithmetic and displayed quantities against the same bundle.

On a wide screen and a phone, compare Ir-175 with Pb-208, inspect B-14 in both directions, expand Si-23 and U-238, follow Fe-60 to Ni-60, and try an unnumbered Lu-177m search. Check the branch cutoff, keyboard focus, both kinds of shared link, Help and each lesson. Inspect the destination of a report link without submitting the issue.
