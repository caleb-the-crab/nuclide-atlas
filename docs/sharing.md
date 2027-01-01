# Sharing views

[**Open the Atlas**](https://nuclideatlas.org/) · [README](../README.md) · [Learning guide](learning-guide.md) · [Data and methodology](data.md) · Sharing views · [Authoring lessons](authoring-lessons.md)

**Contents**

- [Share from the Atlas](#share-from-the-atlas)
- [Links for teaching](#links-for-teaching)
- [Query format, version 1](#query-format-version-1)
  - [Framing and validation](#framing-and-validation)
- [Using the exploration API](#using-the-exploration-api)

## Share from the Atlas

Choose **Share** in the header. **Current view** captures the selection, layout, filters, appearance and camera at the moment you open Share. The recipient starts with playback paused. If a state is selected, the second link opens just that state with the default settings and frames its connections automatically.

Choose **Copy** and look for the confirmation, or use the device share button when available. The link fields are selectable for manual copying. Press **Esc** or use the close button to return to the atlas. Opening Share leaves your own playback and browser history alone.

During a lesson, **Share** still captures the current Atlas view. The camera rectangle accounts for the open drawer. The lesson, passage and return point stay local and the URL format is unchanged. See [Authoring lessons](authoring-lessons.md) for details of lesson checkpoints.

Links use the current host and path. For example, [a local Fe-54 link](http://127.0.0.1:4173/?nucleus=Fe-54) opens your own running copy. For a class using a different installation, put the same query after the address your students can reach. All view information travels in the URL. No account, server-side storage or extra requests are needed. Each installation uses its own bundled scientific data.

> [!IMPORTANT]
> Isomer indices follow the bundled evaluation. For example, the 1,420.7 keV level called `Sc-58m` in the 2020 data is `Sc-58m3` in the 2026 data. Older links still select the index they specify. Check the excitation and lifetime before reusing a worksheet.

An unnumbered search such as `Ag-110m` offers a comparison when more than one isomer exists. A permanent link always requests one exact state. Both `?nucleus=Ag-110m` and `?nucleus=Ag-110m1` open the first isomer. Use `?nucleus=Ag-110m2` for the long-lived state. Record reports link to the public Atlas without local filters, host names or camera data.

## Links for teaching

| Open this view | Try this with the class |
| --- | --- |
| [C-14 decay on the Segrè chart](https://nuclideatlas.org/?nucleus=C-14&layout=chart&states=ground&branch=100) | Follow the β− arrow to N-14. Which count increased and which decreased? The 100% minimum branch isolates the path in this dataset. Set it to zero to compare the incoming paths. |
| [Mo-99](https://nuclideatlas.org/?nucleus=Mo-99) → [Tc-99m](https://nuclideatlas.org/?nucleus=Tc-99m) → [Tc-99](https://nuclideatlas.org/?nucleus=Tc-99) | Follow the main β− branch, then the turquoise IT arrow. Compare the two technetium half-lives. Which step preserves both Z and N? |
| [Stable ground states](https://nuclideatlas.org/?layout=chart&states=ground&stability=stable&colour=parity) | Compare the four even–odd groups. Change States to All states to include observationally stable Ta-180m. |
| [Pb-208 in the neutron table](https://nuclideatlas.org/?nucleus=Pb-208&layout=neutron&colour=proton) | Find N = 126 and read the proton shell colour at Z = 82. Change to the proton table and colour by neutron shell. |
| [Triple periodic at 180°](https://nuclideatlas.org/?layout=triple&angle=180&colour=neutron) | Compare this intermediate arrangement with the stops at 120° and 240°. Which colours come together as the neutron table forms? |

## Query format, version 1

Start with `?`, separate parameters with `&` and use decimal points. For example, `?nucleus=Hf-178m2&layout=proton&fold=42.5` opens a partially folded proton table. Use `&amp;` for separators in HTML attributes. Generated full links include `v=1` and usually omit defaults. A missing version uses version 1, including for permanent state links.

| Parameter | Values | Default |
| --- | --- | --- |
| `nucleus` | Element symbol, mass and optional isomer suffix. Examples include `Fe-54`, `Tc-99m`, `Hf-178m2`. Case and the hyphen are optional. `g` specifies ground and `m1` means `m`. | No selection |
| `layout` | `electron`, `proton`, `neutron`, `triple`, or `chart` as shorthand for the electron layout at 0% | `electron` |
| `fold` | 0–100 percent for electron, proton or neutron. Use `layout=neutron&fold=0` to start on the chart with the neutron button active. | 100 |
| `angle` | 0–360 degrees for `triple`. Electron, proton and neutron stops are at 0°, 120° and 240°. | 0 |
| `colour` | `orbital`, `proton`, `neutron`, `parity`, `binding`, `index`, `neutral` | `orbital` |
| `states` | `all`, `ground`, `isomers`, `multiple` (multiple isomers), `abundance` | `all` |
| `from`, `to` | Inclusive half-life limits. Use `any`, `1ns`, `1us`, `1ms`, `1s`, `1min`, `1h`, `1d`, `1yr`, `1kyr`, `1Myr`, `1Gyr` or `stable`. | Both `any` |
| `stability` | `stable` is an alias for `from=stable` when `from` is absent. | Unset |
| `modes` | Comma-separated enabled arrow groups from `alpha`, `beta-minus`, `ec-beta-plus`, `beta-plus`, `ec`, `it`, `other`, or `none`. The combined EC / β+ group is distinct from the two individual groups. | All |
| `branch` | Minimum branching percentage, 0–100 in steps of 0.1 | 0 |
| `layers` | Comma-separated visible layers from `cubes`, `arrows`, `symbols` (labels), `grid`, or `none` | All |
| `depth` | `count` (N or Z according to table) or `excess` (N − Z). Chart depth always shows isomer index. | `count` |
| `size` | Cube size, 0.5–1.25 in steps of 0.05 | 1 |
| `spacing` | Table spacing, 0.6–2 in steps of 0.05 | 1 |
| `width` | Arrow width, 0.4–3 in steps of 0.1 | 1 |
| `opacity` | Arrow opacity, 0.1–1 in steps of 0.05 | 0.35 |
| `projection` | `orthographic` or `perspective` | `orthographic` |
| `camera` | Seven comma-separated decimals described below | Automatic framing |
| `blend` | Four weights for chart, electron, proton and neutron positions, each 0–1 and summing to 1. Share adds this only during a transition between layout buttons. | Derived from layout and position |

### Framing and validation

For hand-written links, omit `camera` to let the atlas fit the selected state, its stack and connections, or the visible population when there is no visible selection. Explicit cameras take precedence.

`camera=x,y,z,yaw,polar,width,height` stores the centre and size of the visible rectangle on the orbit target plane, excluding the controls and inspector. Coordinates and spans use atlas world units. Yaw is the azimuth around +Y from +Z, in radians from −π to π. Polar angle runs from 0 to π from +Y. Both spans must be positive. The decoder bounds coordinates to ±10,000, width to 0.001–50,000 and height to 0.001–1,500. Generated links keep five decimal places for coordinates, spans and transformation positions, six for camera angles and eight for blend weights, trimming trailing zeros.

The rectangle gives both pan and zoom. The atlas reconstructs the orbit target, using the zoom for orthographic views or the distance at the current field of view for perspective. On a different screen it fits that rectangle into the available space, subject to camera limits. Extra space, label placement and the projected positions of objects away from the target plane can vary. The inspector, pinned legend and controls can occupy different sides of the screen.

The first value of a repeated parameter wins. Unknown keys are ignored. Invalid values fall back independently to defaults. Invalid lists, incomplete cameras and reversed half-life ranges fall back as a unit. Unsupported versions retain only an exact nucleus if available. The atlas never substitutes a nearby state for a missing isomer. For example, a missing `m3` stays unselected even if `m4` exists. A selected record excluded by a population filter stays selected with a warning and the filters stay in effect. A permanent link removes these restrictions.

## Using the exploration API

[src/exploration.js](../src/exploration.js) defines the plain data model. `normalizeExploration` fills defaults and validates supplied values. `parseExploration` accepts a query string and `serializeExploration` returns a query without the leading question mark. In memory, `position` holds the fold percentage or triple angle, `layers` and `modes` are arrays, and the camera has a three-number `target` array plus `yaw`, `polar`, `width` and `height`. Use a new version for incompatible changes and keep the version 1 defaults and decoding rules for old links.

[src/app.js](../src/app.js) creates an internal `explorations` controller after the network, controls and renderer are ready. Each application replaces the complete exploration. A caller can keep a snapshot for incremental changes or save a return point for a sequence.

```js
const restore = explorations.checkpoint()
const previous = explorations.capture()
try {
  explorations.apply({nucleus: 'Mo-99', colour: 'index'})
  explorations.apply({nucleus: 'Tc-99m', colour: 'index'})
  explorations.apply({...previous, nucleus: 'Tc-99', camera: null})
} finally {
  restore()
}
```

The controller resolves labels against the loaded dataset, configures filters and a paused transformation, updates the selection and decay path, then frames the settled geometry. This uses the same scientific calculations and renderer as interactive changes. Hover, menus, search text, scroll position, playback, fullscreen and loading state are outside the model.
