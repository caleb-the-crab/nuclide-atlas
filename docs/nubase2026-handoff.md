# NUBASE2026 migration handoff

[Migration brief](nubase2026-data-migration.md) · 31 December 2026

The working tree now builds and serves NUBASE2026 with AME2026. The [source and selection notes](data.md) explain the evidence rules and how to reproduce the extracts. The [learning guide](learning-guide.md) and in-app Guide use the new numbers. This is a local build. No deployment or old-link redirects are included.

| Measure | 2020 atlas | Original trial | Implemented |
| --- | ---: | ---: | ---: |
| Ground states | 3,402 | 3,433 | 3,443 |
| Isomers | 1,933 | 2,060 | 2,055 |
| States | 5,335 | 5,493 | 5,498 |
| Nuclides with isomers | 1,328 | 1,405 | 1,396 |
| Stable states, including Ta-180m | 254 | 251 | 251 |
| Mapped paths before folding or filtering | 5,430 | 6,102 | 5,736 |
| ENDF-resolved branches | 256 | 249 | 267 |

## Rebuild and verify

With Python 3.10+ and Node 22, run `npm ci` if dependencies are missing, then `npm run data`, `npm test` and `npm run build`. Serve `public/` with `npm start`. The bundled inputs suffice for the normal build. The optional PDF extraction step has its own dependency and pinned paper. [The migration tests](../test/nubase.test.js) cover the observation markers, sample exclusions, feeding, revised energies, discovery matches and new modes.

- Compare Pb-208 (no decay) with Te-123 (the sole stable parent with a reported path). The comparison of all 6,151 ASCII records with Table I recovered 873 changed markers. In the selected population, 443 printed bare question marks override numeric ASCII entries. The three double-capture paths have separate evidence in the lifetime notes and no assigned percentage. Of 248 displayed branches carrying an inference note, 229 map to arrows. Limits and unresolved states stay outside the graph.
- Follow U-238 at a 50% minimum through Th-234 → Pa-234m → U-234. Check the inference note and the 76.5 keV level. Compare K-31 → Ar-30 → S-28 with Al-20 → Ne-17, then inspect Xe-124, Ba-137m and O-13. The local browser check covered the Pa-234m note and the K-31 route through Ar-30, including its 2.42 MeV release.
- The new data URL uses `v=4`, the bundle `v=18` and the stylesheet `v=11`. Publish the generated data, bundle and HTML together when ready. Zero-based row slot 5 now holds the discovery year or null in place of the former LiveChart-only flag. Branch slot 6 records whether the ASCII intensity was inferred. Numeric row IDs are build-local. Older isomer links use the new indices directly, including [Sc-58m3](sharing.md).

## Remaining review

1. **Coverage.** The FRIB discovery requirement admits 98 new ground states and removes 57 old ones. A LiveChart entry or an estimated lifetime alone no longer establishes discovery. Review the missing or conflicting FRIB assignments for Au-169, Bk-239, Bk-252 and the heaviest chains before relaxing this rule. In particular, Au-169m and Bk-239m lack an admitted ground cube. Six otherwise mappable modes have no admitted daughter, from Cr-42, Ni-49, Ge-59, Se-63, Es-241 and Es-243. Recheck against the next archived map and record evidence for exceptions.
2. **Isomer discovery.** All 3,443 isotopes and 1,676 isomers have a year. For the remaining 379 isomers, compare the original FRIB references with Table I by energy, spin and lifetime. For example, the FRIB 1,185 ns entry does not agree with either new millisecond Sc-58 level. The 0.60 µs level does match m3. Review the six manually admitted estimated levels in `qualifying_isomer` and the lifetime-based associations before adding a discovery-year filter. The inspector exposes years under Data sources and notes.
3. **Branch evidence.** Ni-48 has central values totalling 115% within large uncertainties. The panel warns about it and displays no negative residual. Review Table I p. 40 and the underlying measurements before attempting a population balance. For Kr-78 and Ba-130, retain the distinction between double-capture evidence and a measured branch fraction. For Th-229m, the ASCII value is truncated. Verify the unit in the p. 182 precision note against the cited measurements before adding more digits.
4. **Feeding.** Four former ENDF groups still use less specific routes. Rb-81m and Pt-197m fail the 10% intensity comparison, I-121 now has separate EC and positron components, and Po-201 has an inferred beta total. Check newer level schemes for those parents before introducing any new overrides. The [Mo-93 measurement](https://doi.org/10.1038/s41598-021-99253-5) supersedes the old split. Explicit NUBASE feeding, alternate indices and the three narrowly matched revisions are documented in [the data notes](data.md#which-state-does-a-decay-reach).

## Decay explanations and lessons

The information buttons, explanation templates and **Learn** lessons were on the `learning-guide` branch, which forked from `main` before this work. Their files are now merged into this working tree. A later Git merge of that branch will meet the same content, so keep this version of any conflicting lines.

- Every mapped arrow has an information button at both ends, tested across all 5,736 paths. Fission, combined clusters and the O-13 breakup have one in the parent record.
- [New templates](../src/concepts.js) cover 2EC, 2γ and β+3αp. Explanations also say when NUBASE inferred a percentage or gives a separate share for the daughter state.
- As before the migration, limits, unresolved IT levels and entries without an admitted daughter have no button. That is 685 entries, 584 of them unresolved IT.
- The lessons use the 2026 values. The three-proton example is now **Al-20 → Ne-17**, followed by **K-31 → Ar-30 → S-28**. The [Al-20 measurement](https://arxiv.org/abs/2412.08245) found a stop at Mg-19, so the lesson does not call the 3p arrow a direct or simultaneous emission.
