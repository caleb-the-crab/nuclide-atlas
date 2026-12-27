# Nuclide Atlas

An offline-capable static Three.js viewer for 3,402 ground-state records across 118 elements. It requires a browser with WebGL 2. The built site, data, fonts, and licenses are in `public/`. No CDN or backend is needed.

## Run and publish

For the live VPS, see the [personal deployment guide](DEPLOY.md) for publishing GitHub `main`, checking the live version and rolling back.

From the repository root run `python -m http.server 4173 --bind 127.0.0.1 --directory public` and open [the atlas](http://127.0.0.1:4173/). Use HTTP so the browser can load the JSON. Publish the contents of `public/` together, including the licenses, at any static hosting path.

Drag to orbit, right-drag to pan and scroll to zoom. Click a cube or press / to search. Try K-40 and U-238. Follow links in the inspector, press R to reset the camera, or use the play button to animate the fold. Element queries offer the most abundant isotope when available, then a stable or long-lived representative.

## Switching tables

Choose **Electrons**, **Protons** or **Neutrons** above the slider. Drag from the Segrè chart at 0% to the chosen table at 100%, or click either endpoint. Switching tables preserves the fold percentage. The same nuclides, selection, filters and decay paths travel with the fold.

| Table | Rows | Each stack shares | Default depth |
| --- | --- | --- | --- |
| Electrons | Seven chemical periods across 32 columns | Element (Z) | Neutrons (N) |
| Protons | 1–2, 3–8, 9–20, 21–28, 29–50, 51–82, 83+ | Proton count Z | Neutrons (N) |
| Neutrons | 0–2, 3–8, 9–20, 21–28, 29–50, 51–82, 83–126, 127+ | Neutron count N | Protons (Z) |

The orbital block key shows the same 32 columns as the electron table. Hover over a cube or select a nuclide to locate its element in the key. On small screens, use the legend button beside Appearance.

Completed nuclear rows align at their rightmost column. Orange labels identify the [conventional nuclear shell closures](https://physics.aps.org/articles/v2/18). These counts provide a reference even where shell gaps change. The final rows start at the left and stay open. Hydrogen-1 has its own N = 0 position before N = 1. Try Pb-208 to see both Z = 82 and N = 126 in the inspector.

Choose **Triply periodic** to rotate through electrons (0°), protons (120°), neutrons (240°) and electrons again (360°). The loop starts at the selected table. Click any stop, scrub in either direction, or press play for a continuous 18-second revolution. Press pause to hold any intermediate view.

## Rebuild

- Run `python -X utf8 tools/prepare.py` with Python 3.10+ to regenerate `public/data.json` and run the scientific checks. It uses the standard library and reuses the three inputs in `raw/`. Move an input aside to download it again. LiveChart can change between extractions.
- Run `npm ci` then `npm run build` with Node 22 to rebuild `public/app.js` from `src/`. HTML and CSS are served directly. Three.js and Lucide are bundled. The checked-in Latin fonts are Archivo (variable weight and width) from `@fontsource-variable/archivo` and IBM Plex Mono (500) from `@fontsource/ibm-plex-mono`.
- Run `npm test` to check row boundaries, stacks, chart and table endpoints, rotation and playback against the bundled data.

## Sources and interpretation

- F. G. Kondev et al., [NUBASE2020](https://www-nds.iaea.org/amdc/ame2020/NUBASE2020.pdf), Chinese Physics C 45, 030001 (2021). [Fixed-width table](https://www-nds.iaea.org/amdc/ame2020/nubase_4.mas20.txt). Ground states with discovery years provide primary half-lives and modes.
- [IAEA LiveChart](https://www-nds.iaea.org/relnsd/vcharthtml/api_v0_guide.html), ENSDF and AME2020, ground_states export dated 2023-10-18. Supplements the table with additional entries, masses and natural abundances. Some supplementary records are sparse or tentative. This is a snapshot, not a discovery census. Only Z ≥ 1 is included. Isomers and individual excited-state transitions are outside the model.
- Ł. Mentel, [mendeleev-data](https://github.com/lmmentel/mendeleev-data/tree/665935bc115d1aaed8a8264ce4cb54c9be8b75f7), neutral configurations, periods and block assignments. La and Ac occupy group 3 followed by the integrated Ce–Lu and Th–Lr rows. He remains an s-block element. Configurations for the heaviest elements can be theoretical.

The chart uses (N, Z, 0). Each table uses (column, reversed row, depth), with constant offsets and spacing for display. Z increases in the opposite depth direction to N so exchanging the two counts keeps equal-mass nuclides separated during the rotation. Appearance can replace the default depth with neutron excess N − Z in every table. Orbital block colours follow the element throughout.

Cube side varies linearly with log time between display limits. Stable entries are largest. Limits and estimated lifetimes use the quoted value, including its qualifier in the inspector. Unknown lifetimes use wireframes and are excluded by numerical lifetime cuts. A year uses 365.25 days.

Arrows connect residual nuclide identities. Ground-state Q in keV is derived from atomic mass excess differences less emitted particle masses expressed as mass excesses. Positron emission subtracts 1,021.9979 keV from capture Q. Combined EC / β+ uses capture Q for width and shows both budgets where possible. These are available energies, not particle line energies. Extrapolated masses and nonpositive differences do not supply Q. Width and opacity use square-root scales with visibility floors. Dashes indicate unknown energy or branching. Positive branch cuts exclude unknown intensities.

Measured EC and positron components replace their combined total when both are given. Known beta-delayed yields are subtracted from inclusive beta fractions. If a measured delayed intensity is unresolved, the residual fraction is unknown and the inspector notes the inclusive figure. Unobserved NUBASE modes marked with a bare question mark are excluded. Bounds, fission, ambiguous clusters and unavailable daughters have no arrow. Rounded intensities are retained without renormalization. Uncertainties are in the sources. K-40 splits 89.28% to Ca-40 and 10.72% to Ar-40. U-238 has a rounded 100% alpha branch to Th-234 at about 4.270 MeV alongside rare channels.
