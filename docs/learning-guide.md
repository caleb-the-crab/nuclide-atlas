# Learning guide

[Back to Nuclide Atlas](../README.md)

Why does carbon-14 decay while carbon-12 stays stable? This guide starts with that question and builds towards decay chains and nuclear shells. You need only the idea that atoms contain protons, neutrons and electrons.

Work through it with [the atlas running](../README.md#quickstart). The lessons build on each other, and each question has an answer you can open after making a prediction.

1. [Read the chart](#1-read-the-chart)
2. [Follow one decay](#2-follow-one-decay)
3. [Predict where an arrow will land](#3-predict-where-an-arrow-will-land)
4. [Find the stable nuclides](#4-find-the-stable-nuclides)
5. [Think in half-lives](#5-think-in-half-lives)
6. [Compare competing branches](#6-compare-competing-branches)
7. [Follow the energy](#7-follow-the-energy)
8. [Trace uranium to lead](#8-trace-uranium-to-lead)
9. [Rearrange the nuclei by shell](#9-rearrange-the-nuclei-by-shell)
10. [Question the data](#10-question-the-data)

There is a [glossary](#glossary) at the end.

## 1. Read the chart

Select **Segrè chart** at the left end of the slider. Each cube is a **nuclide**, a nucleus with a particular number of protons and neutrons.

- **Z**, the number of protons, increases upwards. It identifies the element.
- **N**, the number of neutrons, increases to the right.
- **A = Z + N** is the **mass number**. It is the 14 in carbon-14.

A row therefore holds the [isotopes](https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism) of one element, which share Z. A column holds **isotones**, which share N. Nuclides with the same A are **isobars**, and they lie on diagonals running from upper left to lower right.

Press **/** and search for **C-12**, then **C-14**. Both have 6 protons, so both are carbon. C-12 has 6 neutrons and C-14 has 8.

**Try it.** Where is oxygen-16 relative to carbon-14?

<details>
<summary>Answer</summary>

Oxygen has 8 protons, so O-16 has 16 − 8 = 8 neutrons. It lies in the same column as C-14, two squares up. The two are isotones.

</details>

## 2. Follow one decay

Select **C-14** and find **β− → N-14** in the panel. In this *beta minus* decay, a neutron changes into a proton and the nucleus emits an electron and an electron antineutrino.

| | Z | N | A |
| --- | --- | --- | --- |
| Carbon-14, the **parent** | 6 | 8 | 14 |
| Nitrogen-14, the **daughter** | 7 | 7 | 14 |

The arrow goes one square left and one up. The element changes because Z changes. The mass number does not, because one nucleon has turned into another.

**Why doesn't C-12 do the same?** The answer is energy. A nucleus can decay on its own only if the products have less total mass than the parent. The missing mass becomes available energy, by E = mc².

- A neutral C-14 atom is slightly heavier than a neutral N-14 atom. The difference makes about **156.5 keV** available.
- C-12 is lighter than N-12. The same change would need an *input* of about **17,338 keV**, so it does not happen spontaneously.

You can check both values in the [LiveChart data](../raw/iaea.csv). The `qbm` column gives the energy available for beta minus decay in kiloelectronvolts (keV), and a negative value means the decay is not possible.

## 3. Predict where an arrow will land

Every decay mode is a fixed move on the chart. If you know what leaves the nucleus or changes inside it, you can work out the daughter.

| Mode | What happens | Move | Example |
| --- | --- | --- | --- |
| **β−** · beta minus | A neutron becomes a proton. An electron and an electron antineutrino leave. | 1 left, 1 up | C-14 → N-14 |
| **β+** · [positron emission](https://www.nndc.bnl.gov/nudat3/guide/betadecay.html) | A proton becomes a neutron. A positron and an electron neutrino leave. | 1 right, 1 down | Na-22 → Ne-22 |
| **EC** · electron capture | A proton captures an atomic electron and becomes a neutron. An electron neutrino leaves. | 1 right, 1 down | Na-22 → Ne-22 |
| **α** · [alpha decay](https://www.nndc.bnl.gov/nudat3/guide/alphadecay.html) | A helium-4 nucleus leaves, taking 2 protons and 2 neutrons. | 2 left, 2 down | U-238 → Th-234 |
| **n** · neutron emission | A neutron leaves. | 1 left | He-5 → He-4 |

Positron emission and electron capture reach the same daughter by different routes. When the source does not separate them, the atlas shows one **EC / β+** arrow. Select **Na-22** to see them listed separately.

Some decays happen in quick succession and are drawn as one arrow. For **Li-9**, **β−n** means beta decay followed by the loss of a neutron.

**Try it.** Work out each daughter, then select the parent to check.

1. Americium-241 (Z = 95) by alpha decay
2. Fluorine-18 (Z = 9) by positron emission or electron capture
3. Li-9 (Z = 3) by β−n

<details>
<summary>Answers</summary>

1. Z = 93 and A = 237, which is **Np-237**.
2. Z = 8 and A = 18, which is **O-18**.
3. Beta decay gives Z = 4 and A = 9. Losing a neutron leaves A = 8, which is **Be-8**.

</details>

**What about gamma rays?** Gamma emission lowers a nucleus's energy without changing Z or N. It is not a move on this chart, so it has no arrow. Spontaneous fission has no arrow either, because it can produce many different pairs of fragments.

## 4. Find the stable nuclides

Open **Filters** and set the minimum half-life to **Stable**. Of the 3,402 records, **253** remain, in a narrow band often called the *valley of stability*.

**The band bends.** Light stable nuclei have similar numbers of protons and neutrons. Ca-40 has 20 of each. Pb-208 has 82 protons and 126 neutrons, about 1.5 neutrons per proton. Every proton repels every other proton electrically, while the attractive nuclear force acts only at short range. In heavier nuclei, extra neutrons add attraction without adding electric repulsion.

**Decay leads back towards the band.** Select **Clear filters** and compare the two sides.

- To the right of the band, nuclei have too many neutrons for their number of protons. **β−** moves them up and to the left.
- To the left of the band, they have too many protons. **β+** and **EC** move them down and to the right.
- **Alpha decay** is most common among heavy nuclei. In **Filters**, turn off every mode except α to see where it occurs.

**Pairs help.** Protons tend to pair with protons and neutrons with neutrons, which lowers the energy. Count the atlas's stable nuclides by whether Z and N are even or odd:

| Z | N | Stable nuclides |
| --- | --- | --- |
| Even | Even | 147 |
| Even | Odd | 54 |
| Odd | Even | 48 |
| Odd | Odd | 4 |

The four odd–odd cases are all light: H-2, Li-6, B-10 and N-14.

**Try it.** Two elements lighter than lead have no stable isotopes. With the stable filter on, can you find the gaps?

<details>
<summary>Answer</summary>

**Technetium** (Z = 43) and **promethium** (Z = 61). Both have odd Z. Every element beyond lead (Z = 82) also lacks a stable isotope in this dataset. Bismuth-209 comes close, with a half-life of about 2 × 10¹⁹ years, more than a billion times the age of the universe.

</details>

Clear the filters before you continue.

## 5. Think in half-lives

You cannot predict when one nucleus will decay. In a large sample, however, a predictable fraction decays in a given time. The [half-life](https://openstax.org/books/chemistry-2e/pages/21-3-radioactive-decay) is the time for half of the original nuclei to decay. After *n* half-lives, the fraction left is (1/2)ⁿ.

| Time for C-14 | Half-lives | Fraction left |
| --- | --- | --- |
| 5,700 years | 1 | 1/2 |
| 11,400 years | 2 | 1/4 |
| 17,100 years | 3 | 1/8 |

A nucleus does not wear out. A C-14 nucleus that has lasted 10,000 years has the same chance of decaying in the next year as a newly formed one.

**Cube size** shows half-life on a logarithmic scale, so equal steps in size represent equal *multiples* of time. The range is too large for an ordinary scale: Po-214 has a half-life of 163 microseconds and U-238 has one of 4.46 billion years. The largest cubes are classified as stable. A wireframe cube means the half-life is unknown.

**Try it.** Earth is about 4.54 billion years old. Look up the half-lives of **U-238** and **U-235**. About how much of each remains from Earth's formation?

<details>
<summary>Answer</summary>

- **U-238** has a half-life of 4.463 billion years. About one half-life has passed, so roughly **half** remains.
- **U-235** has a half-life of 704 million years. About 6.4 half-lives have passed, so roughly **1%** remains.

This is why U-235 is now only about 0.72% of natural uranium. It was a much larger share when Earth formed.

</details>

### Half-life in use

Different jobs need different half-lives. Search for each of these.

| Nuclide | Half-life | Why it suits the job |
| --- | --- | --- |
| **F-18** | 110 minutes | Lasts long enough for a PET scan, then fades within a day |
| **I-131** | 8.0 days | Collects in the thyroid, where its radiation can treat disease |
| **Am-241** | 433 years | Gives a smoke detector a nearly constant source for its working life |
| **C-14** | 5,700 years | Dates once-living material up to about 50,000 years old |
| **K-40** | 1.25 billion years | Helps date rocks, using the argon-40 it leaves behind |

## 6. Compare competing branches

Some nuclides can decay in more than one way. Each possibility is a **branch**, and its percentage is the share of decays that follow it. More probable branches generally have more opaque arrows.

Select **K-40**. In this dataset, 89.28% of decays lead to Ca-40 by β− decay and 10.72% to Ar-40 by EC or β+ combined.

Both directions are open because K-40 is odd–odd, with 19 protons and 21 neutrons. Either change produces an even–even nucleus with less mass. Ar-40 and Ca-40 are both classified as stable, with K-40 between them on the A = 40 diagonal.

Two percentages in the K-40 panel are easy to confuse:

- **Natural abundance (0.0117%)** is the fraction of potassium atoms that are K-40.
- **Branch percentage (89.28% or 10.72%)** describes what happens *when a K-40 nucleus decays*.

Neither says how soon a decay will happen. That is the half-life.

**Try it.** Copper-64 has 29 protons and 35 neutrons. Predict its two daughters.

<details>
<summary>Answer</summary>

It is also odd–odd and decays both ways: to **Ni-64** by EC or β+ (61.52%) and to **Zn-64** by β− (38.48%).

</details>

## 7. Follow the energy

The **Q value** is the energy a decay makes available from the difference in mass. Wider arrows have larger Q values. A dashed arrow means the Q value or branch percentage is missing.

**The products share Q.** In alpha decay, the light alpha particle takes most of it and the heavy daughter recoils with a little. In beta decay, the electron and antineutrino share the energy differently each time, so the electrons have a range of energies. If the daughter forms in an excited state, some energy emerges later, often as gamma rays.

**Positron emission needs extra energy.** The atlas uses neutral-atom masses. With these, positron emission has 1,022 keV less available than electron capture, which is the energy of two electron masses. Compare the two Na-22 entries: 2,843 keV for EC and 1,821 keV for β+. If a nucleus has less than 1,022 keV available for this change, only electron capture is possible.

### A little more energy, a much shorter wait

These nuclides all decay by alpha emission, and all have even Z and even N.

| Parent | Q (MeV) | Half-life |
| --- | --- | --- |
| Th-232 | 4.08 | 14.0 billion years |
| U-238 | 4.27 | 4.46 billion years |
| Ra-226 | 4.87 | 1,600 years |
| Rn-222 | 5.59 | 3.82 days |
| Po-218 | 6.11 | 3.10 minutes |
| Po-214 | 7.83 | 163 microseconds |
| Po-212 | 8.95 | 294 nanoseconds |

Q changes by a factor of about 2.2. The half-life changes by a factor of more than 10²⁴.

An alpha particle does not have enough energy to climb over the electrical barrier around the nucleus. Quantum mechanics gives it a small chance of *tunnelling* through. With more energy, the barrier it faces is both thinner and lower relative to that energy, and the chance rises extremely fast.

### Where is energy stored?

**Binding energy** is the energy needed to separate a nucleus into individual protons and neutrons. Dividing it by A shows how tightly each nucleon is bound on average.

| Nuclide | Binding energy per nucleon (MeV) |
| --- | --- |
| H-2 | 1.11 |
| He-4 | 7.07 |
| Fe-56 | 8.790 |
| Ni-62 | 8.795 |
| U-238 | 7.57 |

The average peaks near iron and nickel. Joining very light nuclei can release energy, which is **fusion**. Splitting very heavy ones can too, which is **fission**. These values are in the `binding` column of the [LiveChart data](../raw/iaea.csv), in keV.

## 8. Trace uranium to lead

A daughter can itself be radioactive. Select **U-238** to highlight the full set of paths that follow from it. Set **Filters → Minimum branch** to **50%** to highlight the main chain. Highlighting stops at any branch below 50%. A daughter stays highlighted if another path reaches it with every branch at or above 50%.

Following the most probable branch at each step gives:

| Step | Parent | Mode | Half-life of parent |
| --- | --- | --- | --- |
| 1 | U-238 | α | 4.463 billion years |
| 2 | Th-234 | β− | 24.1 days |
| 3 | Pa-234 | β− | 6.70 hours |
| 4 | U-234 | α | 245,500 years |
| 5 | Th-230 | α | 75,400 years |
| 6 | Ra-226 | α | 1,600 years |
| 7 | Rn-222 | α | 3.82 days |
| 8 | Po-218 | α | 3.10 minutes |
| 9 | Pb-214 | β− | 27.1 minutes |
| 10 | Bi-214 | β− | 19.9 minutes |
| 11 | Po-214 | α | 163 microseconds |
| 12 | Pb-210 | β− | 22.2 years |
| 13 | Bi-210 | β− | 5.01 days |
| 14 | Po-210 | α | 138 days |
| End | **Pb-206** | | Stable |

**Why the zigzag?** Alpha decay removes equal numbers of protons and neutrons. A heavy nucleus has more neutrons to begin with, so its neutron-to-proton ratio rises. Beta minus decay then brings the ratio back down.

**Why is radon a concern in homes?** Rn-222 is a gas, so it can escape from rock and soil and collect indoors. Its short-lived daughters are solids that can lodge in the lungs.

**There are four families.** Alpha decay lowers A by 4 and beta decay leaves it unchanged. Along a chain of only these decays, the remainder when A is divided by 4 never changes.

| Starts with | Remainder | Ends at |
| --- | --- | --- |
| Th-232 | 0 | Pb-208 |
| Np-237 | 1 | Tl-205 |
| U-238 | 2 | Pb-206 |
| U-235 | 3 | Pb-207 |

Np-237 has a half-life of about 2.1 million years. Any that was present when Earth formed has long since decayed.

**Try it.** Without the chart, work out how many alpha and beta minus decays take Th-232 (Z = 90) to Pb-208 (Z = 82).

<details>
<summary>Answer</summary>

A falls by 24, which takes 24 ÷ 4 = **6 alpha decays**. Those lower Z by 12, to 78. Reaching 82 takes **4 beta minus decays**.

Follow the chain to **Bi-212**, where it splits. About 64% goes through Po-212 and 36% through Tl-208. Both paths use one alpha and one beta decay in a different order, and they meet again at Pb-208.

</details>

Clear the filters before you continue.

## 9. Rearrange the nuclei by shell

Choose **Electrons**, **Protons** or **Neutrons**, then select **Periodic table**. The animation rearranges the same cubes. It does not show time passing.

| View | What sets the row? | What is in a stack? |
| --- | --- | --- |
| Electrons | The period in the chemical periodic table | Isotopes with the same Z, ordered by N |
| Protons | The proton shell being filled | Isotopes with the same Z, ordered by N |
| Neutrons | The neutron shell being filled | Isotones with the same N, ordered by Z |

**Electron shells** govern chemistry. Isotopes of an element have the same number of electrons when neutral, so they behave almost identically in chemical reactions. Cube colours show the element's [orbital block](https://openstax.org/books/chemistry-2e/pages/6-4-electronic-structure-of-atoms-electron-configurations) in every view.

**Nuclear shells** are separate. Protons and neutrons each fill their own energy levels. When a group of levels is full and the gap to the next is large, the nucleus is more tightly bound than its neighbours. The counts at which this happens are called **magic numbers**: 2, 8, 20, 28, 50 and 82, plus 126 for neutrons. The atlas labels them in orange.

Noble gases have 2, 10, 18, 36, 54 and 86 electrons. Only the 2 matches, because electrons and nucleons move under different forces.

**Look for the evidence.** Filter for stable nuclides on the Segrè chart and compare columns. N = 20 has five and N = 82 has six. N = 19 and N = 21 have none. Tin, with the magic number Z = 50, has ten stable isotopes, more than any other element.

**Doubly magic** nuclei have magic numbers of both protons and neutrons. Compare He-4, O-16, Ca-40 and Pb-208, which are all stable here, with these:

| Nuclide | Z | N | Half-life |
| --- | --- | --- | --- |
| Ni-56 | 28 | 28 | 6.08 days |
| Sn-132 | 50 | 82 | 39.7 seconds |
| Sn-100 | 50 | 50 | 1.18 seconds |

Magic numbers give extra binding, but they cannot make up for being far from the stable band. The numbers themselves can change there too. [In Mg-32, the gap at N = 20 is much weaker](https://physics.aps.org/articles/v2/18) than in Ca-40.

**Try it.** Choose **Triple periodic**, keep **Pb-208** selected and press play. Where does it land in the proton and neutron tables?

<details>
<summary>Answer</summary>

At the right-hand end of a completed row in both, because 82 protons and 126 neutrons each complete a shell. In the electron table, lead sits partway along the sixth period.

</details>

## 10. Question the data

A clean chart can make its numbers look more certain than they are. As you explore, remember:

- **"Stable" is a classification.** The atlas follows its source, and a very slow decay may still be possible. Select **Te-123**: the source calls it stable, yet also lists electron capture and a half-life of more than 2 × 10¹⁵ years.
- **Some values are estimates or limits.** Look for ≈, <, > and "(est.)" in the panel.
- **Only ground states have cubes.** Technetium-99m, widely used in medical imaging, is a long-lived excited state of Tc-99. The atlas shows only the Tc-99 ground state, with a half-life of 211,100 years, compared with about 6 hours for Tc-99m.
- **A missing arrow does not prove that a decay is impossible.** It may be unobserved, have only a limit or have no single daughter.

For excited states, gamma rays and uncertainties, look up the nuclide in [NuDat](https://www.nndc.bnl.gov/nudat3/). The [data and display notes](data.md) explain the atlas's sources, calculations and omissions.

### Questions to explore

- Pick an odd mass number, such as A = 99, and follow its diagonal. How many nuclides are stable? Which way do the arrows point on each side?
- Which lighter nuclides decay by alpha emission? Start with **Be-8** and look at what it leaves.
- Choose **Appearance → Depth → Excess (N − Z)**. How does the neutron excess of stable nuclides change from light to heavy elements?
- Select **Sr-90**, a product of uranium fission. Why do fission fragments usually undergo β− decay? Compare the neutron-to-proton ratio of U-235 with those of stable nuclides near Z = 40.

## Glossary

| Term | Meaning |
| --- | --- |
| **Alpha particle (α)** | A helium-4 nucleus: two protons and two neutrons |
| **Branch** | One of the possible ways a nuclide can decay |
| **Daughter** | The nuclide left after a decay |
| **Electronvolt (eV)** | A small unit of energy. 1 MeV = 1,000 keV = 1,000,000 eV |
| **Ground state** | The lowest energy state of a nucleus |
| **Half-life** | The time for half of a large sample to decay |
| **Isobars** | Nuclides with the same mass number, A |
| **Isomer** | A long-lived excited state of a nucleus |
| **Isotones** | Nuclides with the same number of neutrons, N |
| **Isotopes** | Nuclides with the same number of protons, Z |
| **Magic number** | A count of protons or neutrons that completes a nuclear shell |
| **Nucleon** | A proton or a neutron |
| **Nuclide** | A nucleus with a particular Z and N |
| **Parent** | The nuclide that decays |
| **Positron** | The antiparticle of the electron, with positive charge |
| **Q value** | The energy a decay makes available |
