# Where the numbers come from

[Back to Nuclide Atlas](../README.md) · [Learning guide](learning-guide.md)

The atlas uses **Z** for the number of protons, **N** for the number of neutrons and **A = Z + N** for the mass number. A nuclear state has a third identifier, its isomer index. Zero denotes the lowest energy state, or ground state. An arrow can include several steps through short-lived levels.

## Which nuclei appear?

[The preparation script](../tools/prepare.py) combines two sets of ground-state records with at least one proton, then adds isomers.

- **3,339 records** come from the [NUBASE2020 table](../raw/nubase.txt). The atlas selects ground states with a discovery year and uses their half-lives and decay modes. F. G. Kondev and colleagues explain the measurements, estimates and notation in [the evaluation](https://www-nds.iaea.org/amdc/ame2020/NUBASE2020.pdf) (*Chinese Physics C* 45, 030001, 2021).
- **63 additional records** come from the [IAEA LiveChart export](../raw/iaea.csv) dated 18 October 2023. This file also supplies atomic masses, natural abundances and some missing half-lives. The [LiveChart field guide](https://www-nds.iaea.org/relnsd/vcharthtml/api_v0_guide.html) describes its use of the [Evaluated Nuclear Structure Data File](https://www.nndc.bnl.gov/ensdf/) and the [2020 Atomic Mass Evaluation](https://www-nds.iaea.org/amdc/).

- **1,933 isomers** belong to **1,328** of those nuclides. The script selects NUBASE indices 1–6 with a discovery year and a nominal half-life or bound of at least 100 ns, plus observationally stable Ta-180m. It excludes withdrawn entries, the explicit <100 ns bound, isobaric analogue records and levels without a qualifying lifetime. An upper limit above 100 ns does not establish that the actual lifetime exceeds 100 ns. This reproducible subset differs slightly from the evaluation’s headline count.

NUBASE uses letters m, n, p, q, r and x for successive indices. The atlas labels them m, m2, m3, m4, m5 and m6. Search also accepts m1 for m. Missing indices stay empty. Numbers can differ between evaluations, so compare excitation, spin and half-life when identifying a level. Index spacing is uniform even where energies differ by orders of magnitude.

The panel gives excitation above ground in keV with the source uncertainty where available. It marks systematic estimates with ≈, preserves tentative spin and parity assignments in parentheses and warns about uncertain or reversed ordering. Nonpositive excitation estimates with uncertain ordering appear as unresolved. The atlas uses the [2022 direct measurement](https://pure.mpg.de/rest/items/item_3399470_1/component/file_3399471/content) of **76.79 ± 0.55 keV** for Ta-180m. Its abundance of 0.01201% comes from the isomer’s NUBASE record. It is included by the Stable filter because [no decay has been observed](https://arxiv.org/abs/2306.01965).

All inputs are bundled. The script can download missing original NUBASE, LiveChart and element files. A new LiveChart export may differ from this snapshot. The state-feeding extract below is versioned separately. Consult the evaluations for uncertainties and [NuDat](https://www.nndc.bnl.gov/nudat3/) for detailed level schemes.

## How do the presets work?

Each preset replaces the state, lifetime, decay mode and minimum branch filters. The manual controls show the resulting choices. Search and panel navigation relax conflicting state or lifetime filters when needed to show a destination.

| Preset | Included states in this snapshot |
| --- | --- |
| Stable | 253 ground states and observationally stable Ta-180m. This uses the same classification as the Stable minimum half-life. |
| Ground states | All 3,402 states with index zero. |
| Isomers | All 1,933 listed states with a positive index. |
| Abundance | 288 ground states and Ta-180m have recorded natural abundance. This includes radioactive states such as K-40. A missing entry does not establish zero abundance. |

The atlas preserves stability and decay records independently. Te-123 is classified as stable and also has a reported EC branch to Sb-123. The percentage describes the share of reported decays through that branch. It gives no decay rate.

## Which state does a decay reach?

Select a destination to follow a path. Open the adjacent chevron for the energy, changes in Z and N, and any feeding notes. The panel lists mapped branches with known percentages first, in descending order, followed by unknown percentages and entries outside the graph. **Parent states** counts distinct parents, even when more than one branch connects a parent to the selection.

An **isomeric transition (IT)** lowers the excitation at fixed Z and N. NUBASE often supplies only the total IT fraction. For an unambiguous first isomer the atlas draws the net return to ground. For higher isomers it needs an identified endpoint. **551** IT entries have unresolved endpoints in this build. Their totals remain in the panel without a guessed arrow. Limits are also excluded from the graph.

The IT lesson uses the [evaluated Tc-99m decay scheme](https://www.nndc.bnl.gov/ensnds/99/Tc/99tc_it_decay_6.0072_h.pdf) to explain the intermediate level omitted from the chart. Page 4 counts about 99 transitions through the 140.511 keV level per 100 parent decays, including internal conversion. The comments on page 2 give about 89 photons of that energy per 100 parent decays. The [NuDat guide](https://www.nndc.bnl.gov/nudat3/guide/gammaemission.html) describes how these two processes share the transitions. The lesson uses the bundled excitation energies and half-lives for the chart exercises.

For changes of isotope, an **isotope total** uses the ground cube as a reference when feeding of the daughter’s individual states is unavailable. Such an arrow alone cannot establish that the ground state was populated directly. Tracing beyond that point follows the displayed ground-state route. The atlas cannot give a complete population balance or a gamma spectrum.

For example, the single **Po-210 → Pb-206** alpha arrow includes a rare route through an excited state. The [January 2025 ENSDF evaluation](https://www.nndc.bnl.gov/ensnds/206/Pb/a_decay.pdf) gives an alpha feeding intensity of **0.001233(21)%** to the **803.043(25) keV** level. The intensity counts decays that reach the level. The gamma-ray intensity is slightly smaller because internal conversion can also release the energy. The lesson rounds the feeding to about 0.00123%. This qualification comes from the evaluation and adds no states to the bundled data.

The beta lesson uses two evaluations of **Cu-64**. Page 2 of the [decay data for Zn-64](https://www.nndc.bnl.gov/ensnds/64/Zn/beta_decay_12.7006_h.pdf) gives an average beta electron energy of **190.74 keV** for a branch with **579.6 keV** available. Page 3 of the [decay data for Ni-64](https://www.nndc.bnl.gov/ensnds/64/Ni/ec_decay_12.7006_h.pdf) gives **17.49** positrons per 100 Cu-64 decays. Subtracting that share from the combined **61.52%** leaves about **44.03%** for electron capture. The Atlas keeps a single EC / β+ arrow to Ni-64.

The [ENDF/B-VIII.0 decay sublibrary](https://www.nndc.bnl.gov/endf-b8.0/download.html) supplies daughter-state assignments for **256 branches**. The importer compares both ends by Z, A and index, checks half-lives within 15% and excitation energies within 0.5 keV or 0.5%, and rejects flagged levels. The decay mode totals must agree within 10% relative. These are matching tolerances, not experimental uncertainties. If the whole group matches, its relative feeding fractions divide the NUBASE total. The atlas skips this step for limits, delayed-branch adjustments and separately measured EC and positron components.

For example, follow [Th-234](https://www.lnhb.fr/nuclides/Th-234_tables.pdf) through Pa-234m, the [31-year Hf-178m2 cascade](https://www.nndc.bnl.gov/nudat3/getdecaydataset.jsp?dsid=178hf+it+decay+%2831+y%29&nucleus=178HF) through Hf-178m, or [Hf-180m β− decay](https://www.nndc.bnl.gov/ensnds/180/Ta/beta_decay_5.53_h.pdf) into Ta-180m. The library can represent a dominant path as 100% even when the full scheme includes weak alternatives.

Three selected schemes take precedence. The [IAEA Mo-99 scheme](https://www-pub.iaea.org/MTCD/Publications/PDF/P1743_web.pdf#page=16) gives about 87.6% feeding of Tc-99m. The [DDEP Cs-137 evaluation](https://www.lnhb.fr/nuclides/Cs-137_tables.pdf) gives 94.57% feeding of Ba-137m. The complements include prompt cascades that bypass those isomers. The [Ta-180 level scheme](https://www.nndc.bnl.gov/ensnds/180/Ta/adopted.pdf) places the [15− isomer’s decay](https://journals.aps.org/prc/abstract/10.1103/PhysRevC.53.1205) into the 9− band. The atlas shows the net path to Ta-180m.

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

**Binding energy per nucleon** starts with the [LiveChart export](../raw/iaea.csv). Its `binding` column already gives keV per nucleon. For an isomer the atlas subtracts the excitation in keV divided by A, then converts to MeV by dividing by 1,000. A missing binding value, unresolved excitation or uncertain ground-state ordering leaves the cube grey. The symbol ≈ marks a systematic mass estimate (`me_systematics = Y`) or an estimated excitation. The scale interpolates between labelled values at 0, 7, 8, 8.5 and 8.8 MeV per nucleon. Most values lie above 7, so this range occupies three quarters of the scale.

Estimates and bounds use the quoted value for size and filtering. For example, a lower limit of >1 s is plotted at 1 s. A year is 365.25 days. A numerical half-life filter hides unknown values and applies to the parent of each arrow, so a visible arrow can end at a hidden daughter.

## Why do some branches look different?

A branch percentage estimates how often a decay follows a particular path. The atlas keeps the source rounding. For **U-238**, the alpha branch rounds to 100% even though the source also lists rare decays. Spontaneous fission can produce many different fragments, so it has no single arrow. Limits on a branch, ambiguous products and daughters outside the dataset also have no arrow.

- **EC / β+** groups electron capture and positron emission. If the source gives both components, as for **Na-22**, the atlas shows them separately. When the mass difference rules out positron emission, the atlas labels the combined entry EC.
- **β−n** means beta decay followed by neutron emission. For **Li-9**, 50.5% of decays emit a delayed neutron and leave **Be-8**. Subtracting that share from the inclusive 100% beta total leaves about 49.5% for **Be-9**. If the delayed share is uncertain because it is missing or only bounded, the atlas shows the inclusive figure and leaves the remaining share unknown.
- In NUBASE, a bare `?` marks an unobserved mode, which the atlas skips. An `=?` marks an observed mode with unknown intensity. Any positive minimum branch filter hides arrows with unknown percentages.

The [beta-delayed particle symbols](learning-guide.md#how-can-one-arrow-show-two-steps) cover **571** mapped arrows under **Other** in this snapshot. Of these, **285** are β−n and **193** are EC/β+p. Those counts describe the chart. To estimate how often a particular parent takes a path, use the percentage on its own branch.

In the lesson, **95.1%** for N-17 and **94.4%** for Ne-17 come from [NUBASE2020](../raw/nubase.txt). The [N-17 decay evaluation](https://www.nndc.bnl.gov/ensnds/17/O/beta_decay.pdf#page=3) and [Ne-17 decay evaluation](https://www.nndc.bnl.gov/ensnds/17/F/ec_decay.pdf) supply details about short-lived levels in O-17 and F-17. Evaluations can use different measurements or normalisations. The Atlas keeps the bundled percentages for the exercises.

**Be-11 → Be-10** is the one β−p arrow here. The [reported proton emission](https://arxiv.org/abs/1907.00114) corresponds to a share of **0.0013%** in NUBASE2020. A [later search](https://arxiv.org/abs/2407.09846) reported only an upper limit of about **0.00022%**. The inspector flags this disagreement. The arrow represents the earlier report.

For **Li-11**, the **4.1%** beside β−2n counts decays with two emitted neutrons. It says nothing about their relative timing. [Delaunay and colleagues](https://arxiv.org/pdf/1906.04699#page=3) used Li-9 to check how often one neutron could trigger two detectors. The peak near 79 ns in Figure 1 is a flight time. Its corresponding neutron energy of about 2 MeV suggests sequential emission for some events.

## Where does the energy go?

The **Q value** is the difference in rest energy between the initial and final systems. The atlas calculates ground-state Q from atomic mass excesses, using the equivalent neutral-atom masses for emitted charged nuclei. Mass excess measures how far an atom’s mass differs from A atomic mass units. The A terms cancel when the mass numbers balance.

For a resolved path, add the parent’s excitation and subtract the daughter’s. For IT the common mass cancels, leaving the excitation difference. The atlas omits calculations that need an estimated or uncertain excitation. A net energy drop can be shared among photons, conversion electrons, atomic relaxation and recoil.

The proton and neutron emission lesson uses the bundled masses for two decays ending at **O-24**. The [two-neutron decay of O-26](https://doi.org/10.1103/PhysRevLett.116.102503) releases about **18 keV**. Subtracting the **757 keV** available from O-25 gives approximately **−739 keV** for O-26 → O-25 + n. The negative value rules out a spontaneous first step to the O-25 ground state.

For **N-17**, subtract the Q value for β−n from the Q value for β−. The parent mass cancels, leaving the energy needed to separate O-17 into O-16 and a free neutron. The result, **8.679 − 4.536 = 4.143 MeV**, agrees with **S(n) = 4143.08 keV** in the [evaluated O-17 data](https://www.nndc.bnl.gov/ensnds/17/O/adopted.pdf). Only the energy left in O-17 as excitation can pay this cost. The electron and antineutrino have already carried away their shares.

The **3p** arrow from **K-31** to **S-28** gives the total proton count for the decay. The proposed intermediate **Ar-30** comes from the [angular measurements in Figure 2(i) and the proposed sequence in Figure 4](https://arxiv.org/pdf/1905.08154#page=3). The Atlas keeps the single arrow and has no Q value for it in this snapshot.

For **U-238 → Th-234 + He-4**, subtract the mass excesses of Th-234 and He-4 from that of U-238. The result is about 4.270 MeV. Even for a transition directly to the ground state, the recoiling thorium nucleus takes some of that energy. Excitation of the daughter can leave still less for the alpha particle. Try the same calculation in [QCalc](https://www.nndc.bnl.gov/qcalc/).

For electron capture the atlas uses the neutral parent–daughter mass difference times c². With neutral atomic masses, positron emission costs two electron rest energies, so **Q(β+) = Q(EC) − 1.022 MeV** to the precision shown here. This accounts for the emitted positron and the difference in electron counts between neutral atoms. The combined arrow uses Q(EC). The atlas does not resolve individual electron shells involved in capture.

The atlas omits Q if it lacks a mass, would need an extrapolated mass or obtains a nonpositive value. Arrow width and opacity use square-root scales with minimum values for visibility. Width stops increasing at 25 MeV. Selection also emphasises arrows, so use the numerical values in the panel for comparisons. One megaelectronvolt (MeV) equals 1,000 kiloelectronvolts (keV).
