# NUBASE2026 Data Migration Guide and Scratchpad

The newly released NUBASE2026 dataset presents an opportunity to expand the coverage of Nuclide Atlas to include the latest available information, however the dataset also brings challenges of its own. This document is for reference, note-taking, and if required, handoff as it pertains to the 2026 data migration.

Updating the dataset from NUBASE2020 to NUBASE2026 datasset will have the following overall effect on the atlas:

Current Atlas	2026 trial	Change
Ground states	3,402	3,433	+31
Metastable states	1,933	2,060	+127
Total cubes	5,335	5,493	+158
Nuclides with isomers	1,328	1,405	+77
Stable states	254	251	−3
Mapped decay arrows	5,430	6,102	+672
ENDF-resolved branches	256	249	−7

### Known issues affecting discovery year
Discovery year has been removed from NUBASE2026 data, which affects the way we distinguish actual discoveries from theoretical extrapolations. It would be prudent to repopulate this data with cross-references to sources like those found at https://people.frib.msu.edu/~chenj/isotope-discovery/archived.html and https://people.frib.msu.edu/~chenj/isotope-discovery/isomers/archived.html, as in addition to a verification filter, the discovery year presents a valuable future filtering opportunity and we would not want to lose it.


### Known issue affecting decay probabilities
The authors explain in section 2.7 that they normalize primary decay intensities to 100% in the machine-readable file, including cases where intensities were unavailable or branches were unobserved. cpc.ihep.ac.cn

Consider lead-208, one of our most important examples of nuclear stability.
Source	Classification	Alpha decay
NUBASE2020	Stable	A ?
NUBASE2026 published table	Stable	α ?
NUBASE2026 downloadable file	Stable	A=100
I verified this directly against both versions of the new evaluation. cpc.ihep.ac.cn

Our existing importer would happily draw a 100% alpha-decay arrow from Pb-208 to Hg-204.

In fact, the trial import produces 37 mapped decay arrows originating from stable nuclei, compared with one in the current application.

I would introduce an explicit distinction in the preparation process between experimentally observed branches, inferred intensities and energetically possible but unobserved branches. The latter should continue to be excluded from the graph.

This is where I would spend the most effort validating the migration.

### New physics
Some new decay processes are included in the data which were not in NUBASE2020. These should get the appropriate treatment with a template and link to an appropriate resource.

Code	Phenomenon	Occurrences	Recommended treatment
2B+	Double electron capture and related positive double-beta processes	24	Extend double-beta explanations
2G	Two-photon emission	1	Special isomeric-transition explanation
B+3Ap	Beta-delayed emission of three alpha particles and a proton	1	Special explanation without a residual-daughter arrow

### Change in isomer lifetime convention
NUBASE2026 explicitly expands its coverage of fission or shape isomers, including some with lifetimes shorter than the nominal 100 ns threshold. cpc.ihep.ac.cn

I would maintain our existing lifetime threshold and represent qualifying states using the existing isomer system. A qualification in a future lesson on metastability would be sufficient.

### Lesson updates
We have just finished explaining how K-31 emits three protons, with experimental evidence suggesting an intermediate Ar-30 nucleus.

The new evaluation actually adopts that intermediate step in its decay data. amdc.impcas.ac.cn

Current Atlas
flowchart LR
    K["K-31"] -->|"3p"| S["S-28"]


NUBASE2026
flowchart LR
    K["K-31"] -->|"p"| A["Ar-30"]
    A -->|"2p"| S["S-28"]


And Ar-30 now has an experimentally evaluated mass that gives us a Q value for its two-proton decay.

I actually think this makes for an even better lesson. Our exercise about the distinction between observed final products and intermediate steps has effectively been demonstrated by the evolution of the evaluated data itself.

For a direct three-proton example, we have a new candidate in Al-20 → Ne-17.

Other changes worth reviewing:
Example	Current Atlas	2026
C-14 half-life	5,700 years	5,697 years
K-40 β−	89.28%	89.59%
K-40 competing branch	EC / β+ 10.72%	EC 10.41%
Na-22 positron emission	90.57%	90.33%
Tc-99 half-life	211,100 years	211,500 years
Ta-180m abundance	0.01201%	0.01176%
Pa-234m excitation	79 keV	76.5 keV
These are direct comparisons against the new machine-readable table. amdc.impcas.ac.cn

Our Cu-64, N-17, Ne-17 and Li-9 branching examples survive the transition particularly well.

### Other notes
#### Isomer identities can change which will affect links
Sc-58m in the current Atlas has an excitation of 1,420.7 keV. That same state is now Sc-58m3, with two newly listed states below it. Gratefully, at this early stage in development we have effectively no users, which means the concern about breaking links is moot. This would not be the case if the application was already finding public uptake, but we can cut over hard since we've got the opportunity to do it cleanly now. Links in the wild can probably be counted on one hand with zero fingers.

#### Our ENDF matching needs another pass
The revised Pa-234m excitation causes the existing matching tolerance to reject the Th-234 → Pa-234m feeding assignment. Consequently, the familiar U-238 decay chain loses its metastable protactinium step in a trial build. We should explicitly reconcile such cases.

#### We should upgrade the mass data alongside NUBASE
Our present importer preferentially takes mass excess and binding energy from the bundled 2023 LiveChart export, which uses AME2020. AME2026 has also been released, complete with machine-readable binding energies and mass excesses. amdc.impcas.ac.cn




### Final note on direction
The ideal end-state for the atlas after the migration is to present the user with a dataset which can be used for education as well as reference insofar as the application scope permits. The data shown in the application should reflect the best available information we have on observed properties so it can find its home in the pocket of a professional as a quick reference tool, just as it can find its home on a curious 14 year old's iPad.