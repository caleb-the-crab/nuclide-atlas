# Nuclide Atlas

Why can carbon-14 decay into nitrogen-14 while carbon-12 stays stable? Explore that question in a 3D chart of **3,402 ground-state records across 118 elements**. Each cube represents a *nuclide*, identified here by the numbers of protons and neutrons in its nucleus. Follow an arrow to see how radioactive decay changes those counts, or fold the chart into the periodic table to see which nuclides belong to the same element.

## Run the atlas locally

Download and unpack the repository or clone it with Git. From the folder containing this README, run the following command with Python 3.

```sh
python -m http.server 4173 --bind 127.0.0.1 --directory public
```

Use `python3` or `py` if that is the name of your Python launcher. Open [the local atlas](http://127.0.0.1:4173/) in a browser with WebGL 2. Leave the terminal open while exploring and press **Ctrl+C** to stop the server.

The [public](public/) folder includes the app, data, fonts and licences. Serving it over HTTP lets the browser load the data. You can explore offline without installing JavaScript packages. External reading links need an internet connection.

## Follow one decay

1. Select **Segrè chart** at the left end of the slider. The horizontal axis counts neutrons (**N**) and the vertical axis counts protons (**Z**). The proton count is the atomic number and identifies the element.
2. Press **/** and search for **C-14**. Carbon has 6 protons. The 14 is its **mass number**, the total number of protons and neutrons, so it has 14 − 6 = 8 neutrons. Compare **C-12**. These two [isotopes](https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism) share Z but differ in N.
3. Return to **C-14** and follow **β− → N-14**. In this *beta minus* decay, a neutron changes into a proton, emitting an electron and an electron antineutrino. The daughter, nitrogen-14, has 7 protons and 7 neutrons. The arrow goes one square left and one up. The element changes, but **A = Z + N** stays 14.

The key to the opening question is energy. A neutral C-14 atom has slightly more mass than a neutral N-14 atom. That difference makes about 156.5 keV of energy available for decay. For C-12 to become N-12, it would have to *gain* energy. You can check both mass differences in the [LiveChart data](raw/iaea.csv) under `qbm`, the energy available for beta minus decay in kiloelectronvolts.

Select any cube to see its direct parents and follow successive daughters. Drag to rotate, right-drag to pan and scroll to zoom. On a touchscreen, drag with one finger, pan with two or pinch to zoom. Press **R** to clear the selection and reset the view. **Guide** includes examples you can open in the atlas.

## Predict where the next arrow will land

With the chart facing you, try predicting the daughter before you select a branch.

| Start with | What happens in the nucleus? | Change on the chart |
| --- | --- | --- |
| **U-238** · [alpha decay](https://www.nndc.bnl.gov/nudat3/guide/alphadecay.html) (α) | A helium-4 nucleus carries away two protons and two neutrons. | Two left, two down to **Th-234** |
| **Na-22** · [positron emission](https://www.nndc.bnl.gov/nudat3/guide/betadecay.html) (β+) | A proton changes into a neutron, emitting a positron and an electron neutrino. | One right, one down to **Ne-22** |
| **Na-22** · electron capture (EC) | A proton captures an atomic electron, forming a neutron and an electron neutrino. | The same step to **Ne-22** |

**How long?** Cube size increases with [half-life](https://openstax.org/books/chemistry-2e/pages/21-3-radioactive-decay). In a large sample of C-14, about half the original C-14 nuclei remain after 5,700 years and a quarter after 11,400 years. The decay time of any one nucleus is unpredictable. The largest cubes are labelled stable. A wireframe cube means the half-life is unknown.

**How often?** Search for **K-40**. Its natural abundance (0.0117%) describes the fraction of potassium atoms that are K-40 in the reference sample. Branch percentages describe what happens *when K-40 decays*. In this dataset, 89.28% lead to Ca-40 by β− decay and 10.72% to Ar-40 by EC or β+ combined.

**How much energy?** More opaque arrows generally indicate more probable branches. Wider arrows indicate a larger **Q value**, the energy available from the mass difference. The products share this energy. In a beta decay, the electron or positron can carry a range of energies. A dashed arrow means the atlas lacks a Q value or branch percentage.

## Compare the same nuclei in three tables

Choose **Electrons**, **Protons** or **Neutrons**, then select **Periodic table** or drag the slider to 100%. The animation rearranges the same cubes. It does not simulate time passing.

| View | What determines a row? | What does a stack contain? |
| --- | --- | --- |
| Electrons | A period of the chemical periodic table | Isotopes with the same Z, ordered by N |
| Protons | A range of proton counts ending at a conventional nuclear shell closure | Isotopes with the same Z, ordered by N |
| Neutrons | A range of neutron counts ending at a conventional nuclear shell closure | [Isotones](https://www.nndc.bnl.gov/nudat3/guide/glossary.html) with the same N, ordered by Z |

Cube colours follow the element’s [electron orbital block](https://openstax.org/books/chemistry-2e/pages/6-4-electronic-structure-of-atoms-electron-configurations) in all three views. Choose **Triple periodic** and press play to cycle through the tables. Try keeping **Pb-208** selected. Its 82 protons and 126 neutrons both fill nuclear shells, so physicists call it *doubly magic*. The orange labels mark conventional magic numbers. [Shell gaps can change](https://physics.aps.org/articles/v2/18) in nuclei far from stability, and the last row in each nuclear table is open.

## Check the evidence

The atlas combines [NUBASE2020](https://www-nds.iaea.org/amdc/ame2020/NUBASE2020.pdf), an [IAEA LiveChart](https://www-nds.iaea.org/relnsd/vcharthtml/VChartHTML.html) snapshot and [mendeleev-data](https://github.com/lmmentel/mendeleev-data). It represents each nucleus in its lowest energy state. Some entries are tentative or incomplete. For excited states, gamma rays and evaluated uncertainties, look up the nuclide in [NuDat](https://www.nndc.bnl.gov/nudat3/).

The [data and display notes](docs/data.md) explain which records enter the atlas, how it calculates Q and why some decays have no arrow.

## Modify or share a copy

- **Text and styles** live in [public/index.html](public/index.html) and [public/style.css](public/style.css). Refresh the browser after editing.
- **JavaScript** lives in [src](src/). With Node.js 22, run `npm ci`, then `npm test` and `npm run build`. The build bundles Three.js and Lucide into `public/app.js`. Include that file when sharing changes. The bundled fonts are Archivo and IBM Plex Mono.
- **Data** can be regenerated from the included [source files](raw/) with `python -X utf8 tools/prepare.py` (Python 3.10 or later). The script checks sample decays and writes `public/data.json`.
- **Static hosting** only needs the contents of `public/`. Keep the files together, including the licences. The project code uses the [MIT licence](LICENSE.md).
