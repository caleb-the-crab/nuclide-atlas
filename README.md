<h1 align="center">
  <a href="https://nuclideatlas.org/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/nuclide-atlas-on-dark.png">
      <img src="docs/nuclide-atlas-on-light.png" width="480" alt="Nuclide Atlas">
    </picture>
  </a>
</h1>

<p align="center">
  An interactive 3D chart of atomic nuclei, their decay paths and the shells that shape them.
</p>

<p align="center">
  <a href="https://nuclideatlas.org/"><img src="docs/open-atlas.svg" height="54" alt="Open nuclideatlas.org"></a>
</p>

<p align="center">
  <strong>Looking for the Atlas? It runs in your browser at <a href="https://nuclideatlas.org/">nuclideatlas.org</a>.</strong><br>
  There is nothing to install and no account to create.
</p>

<p align="center">
  <a href="https://nuclideatlas.org/?nucleus=U-235&amp;layout=chart"><img src="https://github.com/user-attachments/assets/c6ca8753-1588-47ba-a382-990049a932db" width="720" alt="The decay chain of uranium-235 highlighted on the chart of nuclides, stepping down to lead-207"></a>
</p>

Search for a nuclide, follow its radioactive decay path, and see how the arrangement of protons, neutrons and electrons influences its properties. The Atlas covers **3,443 ground states** and **2,055 nuclear isomers** across **118 elements**, joined by **5,736 mapped transitions**, using the NUBASE2026 and AME2026 evaluations.

- **Follow any decay chain.** Trace a nuclide through its daughters, or work backwards to its parents.
- **Fold the chart into periodic tables.** Arrange the same nuclei by electron, proton or neutron shell.
- **Compare isomers.** Put the long-lived excited states of one nucleus side by side.
- **Learn as you explore.** Short guided lessons explain each kind of decay using live examples.
- **Share what you find.** Every view has its own link, ready for a worksheet or a message.

<table>
  <tr>
    <td width="50%"><a href="https://nuclideatlas.org/?layout=triple"><img src="https://github.com/user-attachments/assets/53ebb292-add7-4720-ab3d-e13aa9c266cc" alt="Animation of the Atlas folding between three periodic tables"></a></td>
    <td width="50%"><a href="https://nuclideatlas.org/?nucleus=Pb-195&amp;layout=chart"><img src="https://github.com/user-attachments/assets/5a9fdcd0-b19d-41cb-80da-f43b135956b4" alt="Decay paths passing through both ground states and isomers, seen at an angle"></a></td>
  </tr>
  <tr>
    <td align="center">Fold between 3D periodic tables built on electron, proton and neutron shells</td>
    <td align="center">See decay paths that pass through metastable nuclei</td>
  </tr>
</table>

## Reading a record

The Atlas is for learning, exploration and supplementary reference. It combines published values, calculations and simplified paths. Consult the original evaluations for authoritative values, complete decay schemes and safety-critical work.

- A branch percentage describes the share **if decay occurs**. Half-life describes how quickly a sample decays. An unknown percentage can belong to an observed route. **Possible decay modes** lists routes without a reported observation, even when a percentage can be inferred.
- **Exact energy state unknown** means the product isotope is known. A † on a highlighted label marks a ground state used as a reference by at least one incoming arrow. The next step can depend on that assumption.
- Open a branch chevron, then **Sources and method**, for source totals, mapping rules and energy calculations. **Nuclear properties** explains estimates and search limits. **Data sources and notes** links to the evaluations and the correction form.

## Places to start

Each link opens the Atlas at that view.

| Open | Look for |
| --- | --- |
| [Uranium-235](https://nuclideatlas.org/?nucleus=U-235&layout=chart) | The chain of alpha and beta decays that ends at stable lead-207 |
| [Technetium-99m](https://nuclideatlas.org/?nucleus=Tc-99m) | A medical isomer that changes energy without changing element |
| [Stable ground states](https://nuclideatlas.org/?layout=chart&states=ground&stability=stable&colour=parity) | The narrow band of stability, and why even numbers win |
| [Binding energy](https://nuclideatlas.org/?layout=chart&colour=binding) | The peak near iron and nickel that makes both fusion and fission possible |
| [The triple periodic view](https://nuclideatlas.org/?layout=triple&angle=180&colour=neutron) | Nuclei caught halfway between the proton and neutron tables |

<details>
<summary><strong>Controls and tips</strong></summary>

<br>

| To do this | Use |
| --- | --- |
| Find a nuclide | Press <kbd>/</kbd> and type a name, symbol or isotope, such as `C-14` |
| See its details and decay paths | Select its cube. Follow a destination or expand the chevron beside it for energy and destination details |
| Explain a decay arrow | Choose the information button beside a symbol under **Decay branches** or **Parent states** |
| Start or resume a lesson | Open **Learn** in the header. **Restore example** brings back the lesson’s prepared view |
| Rotate, pan, zoom | Drag, right-drag, scroll. On a touchscreen, drag with one finger, drag with two, pinch |
| Compare the states of one nuclide | Select a turquoise-edged cube in a table, then use the state buttons and **Compare states** in the panel |
| Find an isomer | Search for `Tc-99m`, `180mTa` or `Hf-178m2`. When several match, compare energies and half-lives and choose one |
| Share an exploration | Choose **Share** in the header and copy **Current view** or the permanent link for the selected state |
| Change what cube colours mean | Choose **Colour** in the legend. Choose **Reading the chart** for symbols and gaps in the data |
| Switch between the chart and a periodic table | Move the slider between **Segrè chart** and **Periodic table** |
| See the original face-on chart | Choose **Segrè chart**, set **Ground states** and press <kbd>R</kbd> |
| Limit the population | Choose **Stable**, **Ground states**, **Isomers** or **Abundance**. On small screens open **Filters** first |
| Adjust what is drawn | Use **Layers** for visibility and **Appearance** for size, spacing, depth and arrows |
| Clear the selection and reset the view | Press <kbd>R</kbd> |

- **Help**, at the top right, explains the symbols without leaving the app.
- **Keyboard.** Focus the chart with <kbd>Tab</kbd> to pan with the arrow keys, rotate with <kbd>Shift</kbd> and the arrow keys, or zoom with <kbd>+</kbd> and <kbd>−</kbd>.
- **Presets** replace the current filters. Select the active preset again or choose **Clear filters** to restore everything. Use **More filters** (or **Filters** on smaller screens) to combine state, half-life and branch criteria.
- **Stable** uses the adopted classification, including observationally stable Ta-180m. **Abundance** selects recorded values. A missing entry does not establish zero abundance. A positive **Minimum branch** excludes unknown shares and compares values before display rounding.
- **Isomer stacks** normally fold into the ground cube in a table. Click empty space or press <kbd>Esc</kbd> to close an open one, or choose **Colour → Isomer index** to open them all.
- **During a lesson**, choose **Explore** to keep the question in view, or minimise the lesson and choose **Resume** later. **Finish** restores the view you had before. Only the last lesson and passage are saved, in your own browser.
- **On a phone**, collapse the panel to its heading to see more of the chart.

</details>

## Documentation

| Guide | What it covers |
| --- | --- |
| [Learning guide](docs/learning-guide.md) | Hands-on questions about isotopes, decay, half-life, energy and nuclear shells, with answers and a glossary |
| [Data and methodology](docs/data.md) | Where the numbers come from and how the Atlas selects, calculates and draws them |
| [Sharing views](docs/sharing.md) | Links for teaching, the URL format and the exploration API |
| [Authoring lessons](docs/authoring-lessons.md) | How to write a guided lesson or attach an explanation to a decay |

## Run your own copy

The hosted site needs no setup. To run the Atlas on your own computer you need [Python](https://www.python.org/downloads/) 3.7 or later and a browser with WebGL 2, which current versions of the major browsers support. There are no packages to install, and the Atlas works offline apart from links to outside reading.

1. **Get the files.** Choose **Code → Download ZIP** at the top of this page and unpack it, or use Git:

   ```sh
   git clone https://github.com/caleb-the-crab/nuclide-atlas.git
   cd nuclide-atlas
   ```

2. **Start the server** from the folder that contains this README:

   ```sh
   python -m http.server 4173 --bind 127.0.0.1 --directory public
   ```

   If `python` is not found, try `python3` or `py`.

3. **Open** <http://127.0.0.1:4173/>.

Leave the terminal open while you use the Atlas, and press <kbd>Ctrl</kbd>+<kbd>C</kbd> there to stop it. The server accepts connections only from your own computer.

<details>
<summary><strong>If something goes wrong</strong></summary>

<br>

| What you see | What to do |
| --- | --- |
| A message asking you to start a local web server | You opened `index.html` directly. Follow steps 2 and 3 above. |
| “Address already in use”, or a permission error for the port | Replace `4173` with another number, such as `4180`, in both the command and the address. |
| A list of files, or a 404 error | Stop the server and start it again from the folder that contains this README. |
| “The atlas could not load” | Check that `public/data.json` exists. Then update your browser and turn on hardware acceleration, or try another browser. |

</details>

## Develop

JavaScript changes need Node.js 22. Rebuilding the data needs Python 3.10 or later.

```sh
npm ci           # install the locked dependencies, once
npm start        # serve public/ at http://127.0.0.1:4173/
npm test         # check the data, views and lessons
npm run build    # bundle src/ into public/app.js
npm run data     # rebuild public/data.json from raw/
```

| To change | Edit |
| --- | --- |
| Text and styles | [public/index.html](public/index.html) and [public/style.css](public/style.css), then refresh the browser |
| Behaviour | The files in [src](src/), then run the tests and the build |
| Lessons | The files in [src/lessons](src/lessons/), following [Authoring lessons](docs/authoring-lessons.md) |
| Data | The [source files](raw/) and [preparation scripts](tools/), following [Data and methodology](docs/data.md) |

To host the Atlas elsewhere, upload everything in `public/`, including the licence files, to any static web host.

## Corrections

Found a number that looks wrong? Open **Data sources and notes** in that nuclide’s record to prepare a GitHub issue with a permanent link to the state. For anything else, [open an issue](https://github.com/caleb-the-crab/nuclide-atlas/issues/new).

## Licence and data credits

The project code uses the [MIT licence](LICENSE.md). Nuclear data are adapted from [NUBASE2026](https://doi.org/10.1088/1674-1137/aebced) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) and AME2026 ([part I](https://doi.org/10.1088/1674-1137/aebcec), [part II](https://doi.org/10.1088/1674-1137/aebceb)), with additional sources listed in [Data and methodology](docs/data.md#which-evaluations-and-extracts-does-the-build-use). Licences for the bundled fonts, libraries and element data are in [public](public/).
