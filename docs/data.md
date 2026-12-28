# Where the numbers come from

[Back to Nuclide Atlas](../README.md) · [Learning guide](learning-guide.md)

The atlas uses **Z** for the number of protons, **N** for the number of neutrons and **A = Z + N** for the mass number. One cube represents one pair (Z, N) in the ground state, the lowest nuclear energy state. An arrow identifies a decay product. It can stand for several steps through higher energy states.

## Which nuclei appear?

[The preparation script](../tools/prepare.py) combines two sets of records with at least one proton. A given pair (Z, N) appears only once.

- **3,339 records** come from the [NUBASE2020 table](../raw/nubase.txt). The atlas selects ground states with a discovery year and uses their half-lives and decay modes. F. G. Kondev and colleagues explain the measurements, estimates and notation in [the evaluation](https://www-nds.iaea.org/amdc/ame2020/NUBASE2020.pdf) (*Chinese Physics C* 45, 030001, 2021).
- **63 additional records** come from the [IAEA LiveChart export](../raw/iaea.csv) dated 18 October 2023. This file also supplies atomic masses, natural abundances and some missing half-lives. The [LiveChart field guide](https://www-nds.iaea.org/relnsd/vcharthtml/api_v0_guide.html) describes its use of the [Evaluated Nuclear Structure Data File](https://www.nndc.bnl.gov/ensdf/) and the [2020 Atomic Mass Evaluation](https://www-nds.iaea.org/amdc/).

This selection includes tentative entries and leaves out some known states. A long-lived excited state is called a *nuclear isomer*. Isomers have no separate cubes here. Gamma emission can lower a nucleus’s energy while leaving both Z and N unchanged, so it has no separate arrow either. Use [NuDat](https://www.nndc.bnl.gov/nudat3/) to examine individual energy levels and transitions.

The script uses the three bundled inputs when present and downloads any missing input. A new LiveChart export may differ from this snapshot. For reproducible comparisons, keep the original files. Consult the evaluations for uncertainties. The number of digits on screen does not establish the precision of a measurement.

## How do the tables line up?

The electron view uses seven periods and 32 columns. The [element data](../raw/elements.json) come from Ł. Mentel’s [mendeleev-data](https://github.com/lmmentel/mendeleev-data) at revision `665935bc115d1aaed8a8264ce4cb54c9be8b75f7`. The configurations describe neutral atoms. Some values for the heaviest elements are predictions. The atlas places La and Ac in group 3, followed by Ce–Lu and Th–Lr respectively. Helium is in the s block because its two electrons occupy the 1s orbital.

The two nuclear tables use the idea of grouping nuclei by shells, explored by [A. B. Więckowski (2019)](https://rjp.nipne.ro/2019_64_5-6/RomJPhys.64.303.pdf). A shell closure occurs when a group of energy levels is filled and there is a large gap to the next available level. The atlas uses fixed reference counts. Compare **Ca-40** and **Mg-32**. Both have N = 20, but [the gap is much weaker in Mg-32](https://physics.aps.org/articles/v2/18).

| Table | Counts in each row, from top to bottom |
| --- | --- |
| Protons | 1–2, 3–8, 9–20, 21–28, 29–50, 51–82, 83 and above |
| Neutrons | 0–2, 3–8, 9–20, 21–28, 29–50, 51–82, 83–126, 127 and above |

Hydrogen-1 occupies N = 0. Completed rows end at the right edge. The last row starts at the left. Depth increases in opposite directions for Z and N so nuclei with equal A stay separate as the tables rotate. Choose **Appearance → Depth → Excess** to compare the neutron excess, N − Z, in all three tables.

## What can a cube tell you?

The side length grows with the logarithm of the half-life, within display limits. Each tenfold increase adds the same length until the scale reaches a limit. **Stable** follows the source classification. A very slow decay could still be possible. A wireframe means no half-life was available.

Estimates and bounds use the quoted value for size and filtering. For example, a lower limit of >1 s is plotted at 1 s. A year is 365.25 days. A numerical half-life filter hides unknown values and applies to the parent of each arrow, so a visible arrow can end at a hidden daughter.

## Why do some branches look different?

A branch percentage estimates how often a decay follows a particular path. The atlas keeps the source rounding. For **U-238**, the alpha branch rounds to 100% even though the source also lists rare decays. Spontaneous fission can produce many different fragments, so it has no single arrow. Limits on a branch, ambiguous products and daughters outside the dataset also have no arrow.

- **EC / β+** groups electron capture and positron emission. If the source gives both components, as for **Na-22**, the atlas shows them separately. When the mass difference rules out positron emission, the atlas labels the combined entry EC.
- **β−n** means beta decay followed by neutron emission. For **Li-9**, 50.5% of decays emit a delayed neutron and leave **Be-8**. Subtracting that share from the inclusive 100% beta total leaves about 49.5% for **Be-9**. If the delayed share is uncertain because it is missing or only bounded, the atlas shows the inclusive figure and leaves the remaining share unknown.
- In NUBASE, a bare `?` marks an unobserved mode, which the atlas skips. An `=?` marks an observed mode with unknown intensity. Any positive minimum branch filter hides arrows with unknown percentages.

## Where does the energy go?

The **Q value** is the difference in rest energy between the initial and final systems. The atlas calculates ground-state Q from atomic mass excesses, using the equivalent neutral-atom masses for emitted charged nuclei. Mass excess measures how far an atom’s mass differs from A atomic mass units. The A terms cancel when the mass numbers balance.

For **U-238 → Th-234 + He-4**, subtract the mass excesses of Th-234 and He-4 from that of U-238. The result is about 4.270 MeV. Even for a transition directly to the ground state, the recoiling thorium nucleus takes some of that energy. Excitation of the daughter can leave still less for the alpha particle. Try the same calculation in [QCalc](https://www.nndc.bnl.gov/qcalc/).

For electron capture the atlas uses the neutral parent–daughter mass difference times c². With neutral atomic masses, positron emission costs two electron rest energies, so **Q(β+) = Q(EC) − 1.022 MeV** to the precision shown here. This accounts for the emitted positron and the difference in electron counts between neutral atoms. The combined arrow uses Q(EC). The atlas does not resolve individual electron shells involved in capture.

The atlas omits Q if it lacks a mass, would need an extrapolated mass or obtains a nonpositive value. Arrow width and opacity use square-root scales with minimum values for visibility. Width stops increasing at 25 MeV. Selection also emphasises arrows, so use the numerical values in the panel for comparisons. One megaelectronvolt (MeV) equals 1,000 kiloelectronvolts (keV).
