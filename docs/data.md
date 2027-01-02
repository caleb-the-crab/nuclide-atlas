# Data and methodology

[**Open the Atlas**](https://nuclideatlas.org/) · [README](../README.md) · [Learning guide](learning-guide.md) · Data and methodology · [Sharing views](sharing.md) · [Authoring lessons](authoring-lessons.md)

Where the numbers in Nuclide Atlas come from, and how the Atlas selects, calculates and draws them.

For learning, exploration and supplementary reference, start with the record. Open a branch chevron for the meaning of its percentage and destination, then **Sources and method** for numerical inputs, evaluation links and calculation rules. The same evidence follows a branch into **Parent states**. Consult the original evaluations for authoritative values, complete decay schemes and safety-critical work.

**Contents**

- [Which nuclei appear?](#which-nuclei-appear)
- [Which evaluations and extracts does the build use?](#which-evaluations-and-extracts-does-the-build-use)
- [How do the presets work?](#how-do-the-presets-work)
  - [What does a stable half-life limit mean?](#what-does-a-stable-half-life-limit-mean)
- [Which state does a decay reach?](#which-state-does-a-decay-reach)
- [How do the tables line up?](#how-do-the-tables-line-up)
- [What can a cube tell you?](#what-can-a-cube-tell-you)
- [Why do some branches look different?](#why-do-some-branches-look-different)
  - [What do the asterisks and uncertainties mean?](#what-do-the-asterisks-and-uncertainties-mean)
- [Where does the energy go?](#where-does-the-energy-go)

The atlas uses **Z** for the number of protons, **N** for the number of neutrons and **A = Z + N** for the mass number. A nuclear state has a third identifier, its isomer index. Zero denotes the lowest energy state, or ground state. An arrow can include several steps through short-lived levels.

## Which nuclei appear?

[The preparation script](../tools/prepare.py) uses the following sources and selection rules. Each [NUBASE2026 record](../raw/nubase_1.mas26) is identified by proton count, neutron count and state index.

- **3,443 ground states** have at least one proton and a matching isotope marked `DISCOVERED` in the [October 2026 FRIB map](https://people.frib.msu.edu/~chenj/isotope-discovery/archived.html). A discovery year refers to the isotope. It does not establish that every property of its ground state has been measured. We exclude withdrawn records, extrapolation-only candidates without discovery evidence and unmatched LiveChart rows.
- **2,055 isomers** belong to **1,396** of these nuclides. We accept indices 1–6 with a nominal half-life or bound of at least 100 ns, plus observationally stable Ta-180m. We exclude withdrawn records, the explicit <100 ns bound, shorter shape isomers and isobaric analogue records. An upper limit above 100 ns does not establish that the lifetime exceeds 100 ns. For estimated lifetimes we require a non-systematic level property, a reported mode or separate evidence in Table I. See [the selection rules](../tools/nubase.py) for the six cases identified from references or notes.
- **1,676 isomer years** come from the [July 2026 FRIB isomer map](https://people.frib.msu.edu/~chenj/isotope-discovery/isomers/archived.html). A match must be unique in both directions within the isotope, with lifetimes agreeing within 5%. Different indices require the same quoted lifetime after unit conversion. Limits, interval strings and systematic lifetime estimates cannot establish a match. These are reproducible associations, subject to review. Unmatched years stay blank. The year in the NUBASE ENSDF column records an archive update.
- The [18 October 2023 IAEA LiveChart snapshot](../raw/iaea.csv) fills missing half-lives for F-13, K-34, Sc-39 and Rb-73 only. These entries carry an IAEA label. See the [LiveChart field guide](https://www-nds.iaea.org/relnsd/vcharthtml/api_v0_guide.html).

NUBASE uses letters m, n, p, q, r and x for successive indices. The atlas labels them m, m2, m3, m4, m5 and m6. Search also accepts m1 for m. Missing indices stay empty. Numbers can differ between evaluations, so compare excitation, spin and half-life when identifying a level. Index spacing is uniform even where energies differ by orders of magnitude.

An unnumbered metastable search with multiple matches requires a choice. The results spell out **m1** for comparison. Permanent links and the record still use **m** for index 1. Four search hints identify long-lived levels by their properties in other references.

| Name in another reference | Atlas state | Excitation (keV) | Atlas half-life |
| --- | --- | ---: | ---: |
| [Ag-110m](https://api.cnsc-ccsn.gc.ca/dms/digital-medias/radionuclide-information-booklet-2022-eng.pdf/object#page=57) | Ag-110m2 | 117.59 | 249.87 d |
| [Sc-44m](https://www.sciencedirect.com/science/article/pii/S096980432200392X) | Sc-44m3 | 271.241 | 58.61 h |
| [Kr-83m](https://agenda.infn.it/event/47982/contributions/271618/attachments/138916/209207/Kr83%20calibration%20.pdf#page=1) | Kr-83m2 | 41.5575 | 1.828 h |
| [Lu-177m](https://www.sciencedirect.com/science/article/pii/S0168900203030614) | Lu-177m3 | 970.1757 | 160.4 d |

The panel gives excitation above ground in keV with the source uncertainty where available. It marks systematic estimates with ≈, preserves tentative spin and parity assignments in parentheses and warns about uncertain or reversed ordering. Nonpositive excitation estimates with uncertain ordering appear as unresolved. For Ta-180m, the atlas uses the evaluation’s **77.3 ± 0.4 keV** and the isomer’s own **0.01176%** natural abundance. It is included by the Stable filter because [no decay has been observed](https://pubmed.ncbi.nlm.nih.gov/37897780/). All abundances come from the NUBASE `IS` field. The ASCII excitation of Th-229m is truncated, so the displayed value omits its rounded-to-zero uncertainty.

## Which evaluations and extracts does the build use?

F. G. Kondev, R. Chakma, W. J. Huang, M. Wang and S. Naimi, [The NUBASE2026 Evaluation of Fundamental Nuclear Physics Properties](https://doi.org/10.1088/1674-1137/aebced), *Chinese Physics C* **50**, 120001 (2026), supplies half-lives, abundances, levels and decay modes. See the [AMDC copy](https://amdc.impcas.ac.cn/masstables/Ame2026/Kondev_2026_Chinese_Phys._C_50_120001.pdf) for §2.7 and Table I. The atlas adapts the open-access evaluation by selecting levels, restoring observation markers, resolving feeding and deriving energies. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

W. J. Huang, R. Chakma, M. Wang, F. G. Kondev and S. Naimi, *The AME2026 Atomic Mass Evaluation*, [part I](https://doi.org/10.1088/1674-1137/aebcec) and [part II](https://doi.org/10.1088/1674-1137/aebceb), *Chinese Physics C* **50**, 120002–120003 (2026), supplies the [unrounded mass table](../raw/mass_1.mas26).

The generated JSON keeps the original numerical rows and edge arrays. A separate sparse `properties` object uses the row index as its key. It retains mass availability, original excitation fields where conversion loses formatting or flags, the NUBASE spin measurement marker, raw abundance entries with trailing digits, systematic time estimates, LiveChart times and changes from combined capture and positron entries to EC. The record reproduces the original `IS` field in **Data sources and notes**. A missing direct-measurement marker gives no basis for classifying a spin assignment as inferred. The four selected cumulative schemes and their links are keyed to the existing cascade designation and parent in [the disclosure rules](../src/disclosures.js).

A normal rebuild uses the bundled inputs and Python 3.10+ with no external Python packages. Run `python -X utf8 tools/prepare.py`. The importer checks the two AMDC snapshots and two CSV extracts together. The old [2020 table](../raw/nubase.txt) remains available for historical comparisons. Keep the bundled LiveChart export for a reproducible build.

To regenerate the small extracts, download the [AMDC paper](https://amdc.impcas.ac.cn/masstables/Ame2026/Kondev_2026_Chinese_Phys._C_50_120001.pdf), [FRIB isotope JSON](https://people.frib.msu.edu/~chenj/isotope-discovery/archived/IsotopeDiscoveryMap-202610.json) and [FRIB isomer JSON](https://people.frib.msu.edu/~chenj/isotope-discovery/isomers/archived/IsomerDiscoveryMap-202607.json). Run these commands from the repository root, adjusting the paths. Only the first command needs pdfplumber (tested with 0.11.9).

```sh
python -X utf8 tools/extract_nubase.py path/to/Kondev_2026_Chinese_Phys._C_50_120001.pdf
python -X utf8 tools/extract_discovery.py path/to/IsotopeDiscoveryMap-202610.json path/to/IsomerDiscoveryMap-202607.json
python -X utf8 tools/prepare.py
```

The extractors verify the original downloads. [discovery.csv](../raw/discovery.csv) contains just isotope identity, archive index, isomer half-life and year. [nubase-markers.csv](../raw/nubase-markers.csv) lists only differences with the printed decay column, keyed by Z, A, index and mode, with the page to check. The extractor aligns all 6,151 ASCII records to Table I in order, skipping 14 print-only x entries. It stops on an unexpected difference, including a changed numeric intensity.

A rebuild from unchanged inputs reproduces the committed bundle exactly. After `npm run data` and `npm run build` on a clean checkout, `git diff --exit-code -- public/data.json public/app.js` should report nothing.

## How do the presets work?

Each preset replaces the state, lifetime, decay mode and minimum branch filters. The manual controls show the resulting choices. Search and panel navigation relax conflicting state or lifetime filters when needed to show a destination.

| Preset | Included states in this snapshot |
| --- | --- |
| Stable | 250 ground states and observationally stable Ta-180m. This uses the same classification as the Stable minimum half-life. |
| Ground states | All 3,443 states with index zero. |
| Isomers | All 2,055 listed states with a positive index. |
| Abundance | 288 ground states and Ta-180m have recorded natural abundance. This includes radioactive states such as K-40. A missing entry does not establish zero abundance. |

The Atlas preserves stability and decay records independently. **Te-123** is classified as stable and has a reported EC branch to Sb-123. Table I explicitly lists this branch, the sole mapped path from a state classified as stable. Its 100% describes the relative share of the route. It gives no decay rate and the adopted evaluation establishes no finite half-life.

> [!NOTE]
> **Research note, 31 December 2026.** The [CUORE preprint](https://arxiv.org/abs/2612.07411) (v2, 9 December 2026) reports L1- and K-shell electron capture after the evaluation. The publication check found an arXiv record and no journal reference. This result does not replace adopted values. A new discovery enters the canonical Atlas after peer-reviewed publication, incorporation in a reputable nuclear evaluation and a documented data update.

### What does a stable half-life limit mean?

The stable designation in Table I includes nuclei with no established finite half-life. **58** stable records have an experimental lower bound in the uncertainty field. See **Nuclear properties**. A search can constrain only one route, sometimes only one final state or shell. Its lower limit need not bound the total half-life. No bound changes cube size, filter lifetime or the Stable preset. NUBASE does not convert all limits to a common confidence level.

- **27 alpha searches** include [platinum](https://arxiv.org/pdf/1102.2545#page=6), [Eu-153](https://publications.jrc.ec.europa.eu/repository/handle/JRC72349) and Pb-204 (>140 quadrillion years). For several possible modes the Table I notes or cited searches identify the channel. These include [Ce-142](https://arxiv.org/pdf/1908.11458#page=22), Nd-146 and Nd-148, Dy-156, Er-162, Yb-168, Os-192, Pt-192 and Pt-198. The order of the decay column alone cannot establish this.
- **17 positive double-beta family** and **12 double-beta minus searches** use the broad NUBASE categories. A positive double-beta entry can include double capture. Specific searches can cover a subset of transitions. The minus group includes Er-170, [Yb-176](https://www.nndc.bnl.gov/ensnds/176/Yb/adopted.pdf) and W-186. For **Te-123**, the [EC bound](https://www.nndc.bnl.gov/ensnds/123/Te/adopted.pdf) comes from a shell-specific search with a conversion to the EC half-life.
- **Ta-180m** has a combined lower limit of 290 quadrillion years across the channels searched, from the [published Majorana result](https://pubmed.ncbi.nlm.nih.gov/37897780/). Use the journal value for this comparison. The earlier preprint used a different combined limit.

## Which state does a decay reach?

Select a destination to follow a path. Open the adjacent chevron for the energy, changes in Z and N, and which energy state is reached. **Final energy state unknown** means an IT total lacks an identified endpoint. **Exact energy state unknown** marks a change of isotope where the Atlas cannot split the destination by energy state. The panel lists mapped branches with known percentages first, in descending order, followed by unknown percentages and entries outside the graph. **Parent states** counts distinct parents, even when more than one branch connects a parent to the selection.

An **isomeric transition (IT)** lowers the excitation at fixed Z and N. NUBASE often supplies only the total IT fraction. For an unambiguous first isomer the atlas draws the net return to ground. For higher isomers it needs an identified endpoint. **584** IT entries have unresolved endpoints in this build. Their totals remain in the panel without a guessed arrow. Limits are also excluded from the graph.

The IT lesson uses the [evaluated Tc-99m decay scheme](https://www.nndc.bnl.gov/ensnds/99/Tc/99tc_it_decay_6.0072_h.pdf) to explain the intermediate level omitted from the chart. Page 4 counts about 99 transitions through the 140.511 keV level per 100 parent decays, including internal conversion. The comments on page 2 give about 89 photons of that energy per 100 parent decays. The [NuDat guide](https://www.nndc.bnl.gov/nudat3/guide/gammaemission.html) describes how these two processes share the transitions. The lesson uses the bundled excitation energies and half-lives for the chart exercises.

For **2,113** mapped changes of isotope with multiple available daughter states, an **isotope total** uses the ground cube as a reference when feeding of the daughter’s individual states is unavailable. Such an arrow alone cannot establish that the ground state was populated directly. Tracing beyond that point follows the displayed ground-state route. The † on a highlighted cube label means at least one drawn, highlighted path reaches it using this rule. Other arrows to the same cube can identify it explicitly. The atlas cannot give a complete population balance or a gamma spectrum.

For example, the single **Po-210 → Pb-206** alpha arrow includes a rare route through an excited state. The [January 2025 ENSDF evaluation](https://www.nndc.bnl.gov/ensnds/206/Pb/a_decay.pdf) gives an alpha feeding intensity of **0.001233(21)%** to the **803.043(25) keV** level. The intensity counts decays that reach the level. The gamma-ray intensity is slightly smaller because internal conversion can also release the energy. The lesson rounds the feeding to about 0.00123%. This qualification comes from the evaluation and adds no states to the bundled data.

The beta lesson uses two evaluations of **Cu-64**. Page 2 of the [decay data for Zn-64](https://www.nndc.bnl.gov/ensnds/64/Zn/beta_decay_12.7006_h.pdf) gives an average beta electron energy of **190.74 keV** for a branch with **579.6 keV** available. The Atlas gives **579.8 keV** from the AME2026 masses. Page 3 of the [decay data for Ni-64](https://www.nndc.bnl.gov/ensnds/64/Ni/ec_decay_12.7006_h.pdf) gives **17.49** positrons per 100 Cu-64 decays. Subtracting that share from the combined **61.52%** leaves about **44.03%** for electron capture. The Atlas keeps a single EC / β+ arrow to Ni-64.

The [ENDF/B-VIII.0 decay sublibrary](https://www.nndc.bnl.gov/endf-b8.0/download.html) supplies daughter-state assignments for **268 branches**. At each end, the importer requires a unique candidate of the same isotope and type (ground or isomer), checks half-lives within 15% and excitation energies within 0.5 keV or 0.5%, and rejects flagged levels. For example, the ENDF level at 382.01 keV in Nb-90 maps to m4, and its 124.67 keV daughter maps to m2. A change of index alone cannot invalidate or prove a match. The decay mode totals must agree within 10% relative. These are matching tolerances, not experimental uncertainties. If the whole group matches, its relative feeding fractions divide the NUBASE total. The atlas skips this step for inferred or unknown totals, limits, delayed-branch adjustments and separately measured EC and positron components.

Four specific revisions pass despite one changed property. Table I pp. 70, 86 and 184 support Tc-94m (76 → 74.9 keV), ground-state In-115 (441 → 523 trillion years) and Pa-234m (78.9 → 76.5 keV). The [ENSDF Fe-60 decay scheme](https://www.nndc.bnl.gov/ensnds/60/Co/beta_decay.pdf) identifies the fourth case. ENDF used a 1.5 million year ground-state parent. NUBASE gives 2.60 ± 0.05 million years. ENSDF assigns 100% to the 58.603 keV Co-60 isomer. The Atlas uses 58.59 keV from NUBASE and subtracts it from 237.281 keV to give 178.691 keV. The exception matches just that ENDF parent and mode. All other checks still apply. Explicit NUBASE daughter shares in square brackets take precedence where the endpoint is unique. These resolve 11 branches including both destinations from Ga-77.

For example, follow [Th-234](https://www.lnhb.fr/nuclides/Th-234_tables.pdf) through Pa-234m, the [31-year Hf-178m2 cascade](https://www.nndc.bnl.gov/nudat3/getdecaydataset.jsp?dsid=178hf+it+decay+%2831+y%29&nucleus=178HF) through Hf-178m, or [Hf-180m β− decay](https://www.nndc.bnl.gov/ensnds/180/Ta/beta_decay_5.53_h.pdf) into Ta-180m. The library can represent a dominant path as 100% even when the full scheme includes weak alternatives.

Four selected schemes take precedence over ENDF. The [direct Mo-93 measurement](https://doi.org/10.1038/s41598-021-99253-5) gives a 4,839-year half-life and 95.7% feeding of Nb-93m. The [IAEA Mo-99 scheme](https://www-pub.iaea.org/MTCD/Publications/PDF/P1743_web.pdf#page=16) gives about 87.6% feeding of Tc-99m. The [DDEP Cs-137 evaluation](https://www.lnhb.fr/nuclides/Cs-137_tables.pdf) gives 94.57% feeding of Ba-137m. The complements include prompt cascades that bypass those isomers. The [Ta-180 level scheme](https://www.nndc.bnl.gov/ensnds/180/Ta/adopted.pdf) places the [15− isomer’s decay](https://journals.aps.org/prc/abstract/10.1103/PhysRevC.53.1205) into the 9− band. The atlas shows the net path to Ta-180m.

To reproduce [the small feeding extract](../raw/endf-feeding.csv), download the [NNDC archive](https://www.nndc.bnl.gov/endf-b8.0/zips/ENDF-B-VIII.0_decay.zip) and run `python -X utf8 tools/extract_feeding.py path/to/ENDF-B-VIII.0_decay.zip`, then `python -X utf8 tools/prepare.py`. The extractor checks the archive digest and reads the ENDF-6 state header and decay records. It keeps β−, EC/β+, IT and α groups feeding isomers and IT from higher isomers.

## How do the tables line up?

The electron view uses seven periods and 32 columns. The [element data](../raw/elements.json) come from Ł. Mentel’s [mendeleev-data](https://github.com/lmmentel/mendeleev-data) at revision `665935bc115d1aaed8a8264ce4cb54c9be8b75f7`. The configurations describe neutral atoms. Some values for the heaviest elements are predictions. The atlas places La and Ac in group 3, followed by Ce–Lu and Th–Lr respectively. Helium is in the s block because its two electrons occupy the 1s orbital.

The two nuclear tables use the idea of grouping nuclei by shells, explored by [A. B. Więckowski (2019)](https://rjp.nipne.ro/2019_64_5-6/RomJPhys.64.303.pdf). A shell closure occurs when a group of energy levels is filled and there is a large gap to the next available level. The atlas uses fixed reference counts. Compare **Ca-40** and **Mg-32**. Both have N = 20, but [the gap is much weaker in Mg-32](https://physics.aps.org/articles/v2/18).

| Table | Counts in each row, from top to bottom |
| --- | --- |
| Protons | 1–2, 3–8, 9–20, 21–28, 29–50, 51–82, 83 and above |
| Neutrons | 0–2, 3–8, 9–20, 21–28, 29–50, 51–82, 83–126, 127 and above |

Hydrogen-1 occupies N = 0. Completed rows end at the right edge. The last row starts at the left. Depth increases in opposite directions for Z and N so nuclei with equal A stay separate as the tables rotate. Choose **Appearance → Depth → Excess** to compare the neutron excess, N − Z, in all three tables.

## What can a cube tell you?

The side length grows with the logarithm of the half-life, within display limits. Each tenfold increase adds the same length until the scale reaches a limit. Table stacks can cap cube size to fit between periods. **Stable** follows the source classification. A very slow decay could still be possible. A wireframe means no half-life was available.

Turquoise edges mark isomers on the chart and cubes containing visible isomers in a table. The edges fade as you zoom out so you can still see the face colours. Selection opens the family and any isomers along the highlighted path. Filtering out the ground state or colouring by isomer index exposes the remaining states. Hiding the cubes leaves folded stacks closed, so arrows to and from their isomers stay hidden. The footer counts included states, even when folded inside another cube. It counts only paths drawn separately in the current layout.

The **Colour** selector in the legend applies the same scale across layouts. Electron block uses the neutral element. Proton shell and Neutron shell use the row ranges above. Even–odd counts groups states by Z and N separately and counts all states passing the filters, including folded isomers. For a count of stable ground states, choose **Ground only** and set the minimum half-life to **Stable**.

**Binding energy per nucleon** starts with the [AME2026 table](../raw/mass_1.mas26). Its binding column already gives keV per nucleon. For an isomer the atlas subtracts the excitation in keV divided by A, then converts to MeV by dividing by 1,000. A missing binding value, unresolved excitation or uncertain ground-state ordering leaves the cube grey. The symbol ≈ marks a systematic mass estimate (`#` in AME) or an estimated excitation. The scale interpolates between labelled values at 0, 7, 8, 8.5 and 8.8 MeV per nucleon. Most values lie above 7, so this range occupies three quarters of the scale.

Estimates and bounds use the quoted value for size and filtering. For example, a lower limit of >1 s is plotted at 1 s. For consistent time filtering the atlas retains its 365.25-day year throughout. NUBASE Table I specifies 365.2422 days. The panel expands common units and converts kyr to years. The comparison table retains compact units. A numerical half-life filter hides unknown values and applies to the parent of each arrow, so a visible arrow can end at a hidden daughter.

## Why do some branches look different?

A dashed arrow has an unknown branch percentage, an unavailable energy calculation or both. Its tooltip and the corresponding record distinguish the two. The arrow remains in the graph.

A branch percentage estimates how often a decay follows a particular path. For reported values the Atlas keeps the source rounding. For **U-238**, the alpha branch rounds to 100% even though the source also lists rare decays. Spontaneous fission can produce many different fragments, so it has no single arrow. Limits on a branch, ambiguous products and daughters outside the dataset also have no arrow.

- **EC / β+** groups electron capture and positron emission. If the source gives both components, as for **Na-22**, the atlas shows them separately. When the mass difference rules out positron emission, the atlas labels the combined entry EC.
- **β−n** means beta decay followed by neutron emission. For **Li-9**, 50.5 ± 1.0% of decays emit a delayed neutron and leave **Be-8**. Subtracting that share from the inclusive 100% beta total leaves about 49.5% for **Be-9**. If an observed delayed share is missing or only bounded, the atlas shows the inclusive figure and leaves the remaining share unknown.
- A printed `?` marks an unobserved mode. **Possible decay modes** preserves it outside the network even when the ASCII table assigns a percentage, as for Pb-208 alpha decay and the single-proton branch of Zn-54. A printed `=?` records an observed mode with unmeasured intensity. The panel qualifies an ASCII inference with ≈ or a bound and a note. If both editions leave the intensity unknown, any positive minimum branch filter hides that arrow. Across the full evaluation the extract recovers 620 bare markers and 253 observed modes with inferred values.
- **2EC** is a specific case of the `2B+` family. Table I marks the general mode as possible. Its half-life notes on pp. 58, 95 and 101 separately report double capture in Kr-78, Xe-124 and Ba-130. Only those three paths appear, with unknown percentages and the neutral mass difference for Q. Evidence includes [direct detection for Xe-124](https://doi.org/10.1038/s41586-019-1124-4) and [geochemical results for Ba-130](https://inspirehep.net/files/0ea8048a6aaa3ee57d2e2cf5f1ecf2c0#page=8).
- **2γ** is a rare [two-photon transition](https://doi.org/10.1038/s41467-020-16787-4) from Ba-137m to ground, grouped with IT. Both photons share the energy drop. The main IT share rounds to 100%.
- **β+3αp** is a [complete breakup](https://www.osti.gov/servlets/purl/2419412) of O-13 after beta decay. Table I p. 24 gives the proton total by subtracting the 88.8% N-13 ground share from 100%. The atlas removes the 0.078% breakup from that 11.2% before assigning the remainder to C-12. There is no additional daughter for the breakup.
- For Ni-48 the 55%, 30% and 30% central values have large uncertainties and exceed 100% in total (Table I p. 40). We keep them with a warning and omit a negative residual. The graph cannot be used as a normalized Monte Carlo distribution.

### What do the asterisks and uncertainties mean?

NUBASE2026 §§2.5 and 2.7 and the Table I legend distinguish observation and intensity. The [pinned format specification](../raw/nubase_1.mas26) describes how the ASCII table assigns the balance of 100% to a missing primary share. In Ir-175 the 0.85 ± 0.28% alpha branch leaves 99.15% for an unobserved EC / β+ mode. A nominal 100% from normalization of a lone unobserved mode is hidden. In contrast, Pa-234m β− was observed and its ≈99.840% is inferred. Open the chevron for its normalization uncertainty and **Sources and method** for the printed observation marker. The presence of an ASCII percentage or uncertainty alone provides no evidence of observation.

The beta intensity counts decays per 100 parents, including delayed particle emission and fission. A measured delayed share is subtracted once, regardless of the number of particles. **B-14** gives 100% − 6.04% ≈ 93.96% for C-14. The asterisk means this share assumes no contribution from the unobserved two-neutron channel. **Mn-70** has no observed delayed contribution to subtract and keeps 100% with the same qualification. By contrast, **Cd-129** has an observed β−n branch of unknown intensity. Its separate ordinary daughter share remains unknown. The minimum filter uses unrounded numerical shares, including conditional estimates. It never reads the list of possibilities.

- **Branch intensity** uses ENSDF last-digit errors. An entry of `99.70 6` is 99.70 ± 0.06%. In `5.45e-5 7` the exponent scales both quantities, giving (5.45 ± 0.07) × 10⁻⁵%. The two asymmetric Si-23 errors retain both sides. A limit remains a limit even if its threshold has an uncertainty. The importer preserves `~` (approximate), `#` (systematics) and restored marker provenance.
- **Half-life** uses the absolute error in columns 82–88 in the reported time unit. A limit with its own unit in that field is kept separately, including for 198 systematic lifetime estimates and five records without a primary time. The IAEA fallback records retain the older values for filtering and identify the source. F-13 uses LiveChart’s converted time uncertainty. Excitation errors remain absolute keV.
- **Display** uses 100 × absolute uncertainty / absolute reported value before rounding. At 0.5% or more the uncertainty appears inline, using the larger side for an asymmetric pair. Smaller ones remain in branch details or **Nuclear properties**. No quoted uncertainty means precision is unspecified. A branching uncertainty is in percentage points.
- **Calculated shares** carry ≈. Delayed residuals are displayed at the coarsest input decimal place, ignoring a nominal 100% normalization and keeping at least one significant digit for small positive results. N-17, Li-11 and Ne-17 give ≈4.9%, ≈6.0% and ≈2.1%. Bounds are rounded outwards to avoid making them stronger. We do not assume independent errors for a normalization or subtraction. The source total and individual inputs keep their errors. When a mode splits over daughter states, an error on the mode applies only to the total. ENDF splits use extra internal digits for filtering. Their usual display is three significant figures, with additional digits near 100% to leave room for the weak route.
- **Overlapping totals** are kept under **Nuclear properties** when no positive beta residual remains (Fe-45 and Ni-48) or separated EC and positron totals overlap delayed branches (Tb-142 and Dy-142).

The [beta-delayed particle symbols](learning-guide.md#how-can-one-arrow-show-two-steps) cover **751** mapped arrows under **Other** in this snapshot. Of these, **398** are β−n and **213** are EC/β+p. Those counts describe the chart. To estimate how often a particular parent takes a path, use the percentage on its own branch.

In the lesson, **95.1%** for N-17 and **94.4%** for Ne-17 come from [NUBASE2026](../raw/nubase_1.mas26). The [N-17 decay evaluation](https://www.nndc.bnl.gov/ensnds/17/O/beta_decay.pdf#page=3) and [Ne-17 decay evaluation](https://www.nndc.bnl.gov/ensnds/17/F/ec_decay.pdf) supply details about short-lived levels in O-17 and F-17. Evaluations can use different measurements or normalisations. The Atlas keeps the bundled percentages for the exercises.

**Be-11 → Be-10** is the one β−p arrow here. The [reported proton emission](https://arxiv.org/abs/1907.00114) corresponds to a share of **0.0013%** in NUBASE2026. A [later search](https://arxiv.org/abs/2407.09846) reported only an upper limit of about **0.00022%**. The inspector flags this disagreement. The arrow represents the earlier report.

For **Li-11**, the **4.1%** beside β−2n counts decays with two emitted neutrons. It says nothing about their relative timing. [Delaunay and colleagues](https://arxiv.org/pdf/1906.04699#page=3) used Li-9 to check how often one neutron could trigger two detectors. The peak near 79 ns in Figure 1 is a flight time. Its corresponding neutron energy of about 2 MeV suggests sequential emission for some events.

## Where does the energy go?

The **Q value** is the difference in rest energy between the initial and final systems. The atlas calculates ground-state Q from atomic mass excesses, using the equivalent neutral-atom masses for emitted charged nuclei. Mass excess measures how far an atom’s mass differs from A atomic mass units. The A terms cancel when the mass numbers balance.

For a resolved path, add the parent’s excitation and subtract the daughter’s. For IT the common mass cancels, leaving the excitation difference. The atlas omits calculations that need an estimated or uncertain excitation. A net energy drop can be shared among photons, conversion electrons, atomic relaxation and recoil.

The proton and neutron emission lesson uses the bundled masses for two decays ending at **O-24**. The [two-neutron decay of O-26](https://doi.org/10.1103/PhysRevLett.116.102503) releases about **18 keV**. Subtracting the **757 keV** available from O-25 gives approximately **−739 keV** for O-26 → O-25 + n. The negative value rules out a spontaneous first step to the O-25 ground state.

For **N-17**, subtract the Q value for β−n from the Q value for β−. The parent mass cancels, leaving the energy needed to separate O-17 into O-16 and a free neutron. The result, **8.679 − 4.536 = 4.143 MeV**, agrees with **S(n) = 4143.08 keV** in the [evaluated O-17 data](https://www.nndc.bnl.gov/ensnds/17/O/adopted.pdf). Only the energy left in O-17 as excitation can pay this cost. The electron and antineutrino have already carried away their shares.

NUBASE2020 gave **K-31 → S-28** as a single 3p decay. NUBASE2026 lists **p** to **Ar-30**, which then decays by **2p**. The intermediate comes from the [angular measurements in Figure 2(i) and the proposed sequence in Figure 4](https://arxiv.org/pdf/1905.08154#page=3). The mass of K-31 is estimated, so the first arrow has no Q value. The second releases **2.42 MeV**.

**Al-20 → Ne-17** is the one 3p arrow in this snapshot. The label gives the net change. [Xu and colleagues](https://arxiv.org/abs/2412.08245) found that Al-20 emits one proton to reach the ground state of **Mg-19**, which then emits two. Avoid presenting it as simultaneous emission.

For **U-238 → Th-234 + He-4**, subtract the mass excesses of Th-234 and He-4 from that of U-238. The result is about 4.270 MeV. Even for a transition directly to the ground state, the recoiling thorium nucleus takes some of that energy. Excitation of the daughter can leave still less for the alpha particle. Try the same calculation in [QCalc](https://www.nndc.bnl.gov/qcalc/).

For electron capture the atlas uses the neutral parent–daughter mass difference times c². With neutral atomic masses, positron emission costs two electron rest energies, so **Q(β+) = Q(EC) − 1.022 MeV** to the precision shown here. This accounts for the emitted positron and the difference in electron counts between neutral atoms. The combined arrow uses Q(EC). The atlas does not resolve individual electron shells involved in capture.

The atlas omits Q if it lacks a mass, would need an extrapolated mass or obtains a nonpositive value. Arrow width and opacity use square-root scales with minimum values for visibility. Width stops increasing at 25 MeV. Selection also emphasises arrows, so use the numerical values in the panel for comparisons. One megaelectronvolt (MeV) equals 1,000 kiloelectronvolts (keV).
