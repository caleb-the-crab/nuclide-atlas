# Nuclide Atlas

> **Follow this link to use the online tool:** https://nuclideatlas.org

Nuclide Atlas is an interactive 3D chart of atomic nuclei that runs in your browser. Explore the inventory of nuclides which make up the natural world and learn about the processes which define them. Search for a
nuclide, follow its radioactive decay path, and see how the orbital arrangements of protons, neutrons, and electrons influence its properties. This NUBASE2026 and AME2026 build covers 3,443 ground states and 2,055 nuclear isomers across 118 elements.


[Data and methodology](docs/data.md) · [2026 migration and verification](docs/nubase2026-data-migration.md) · [Report an error or suggest a correction](https://github.com/caleb-the-crab/nuclide-atlas/issues/new)

The Atlas maps **5,736 transitions**. **Possible decay modes** lists energetically allowed processes for which NUBASE reports no observation. These have no arrows. For a correction to a particular state, open **Data sources and notes** in its record to prepare a GitHub issue with the permanent link.

<img width="600" alt="triple-periodic-anim" src="https://github.com/user-attachments/assets/53ebb292-add7-4720-ab3d-e13aa9c266cc" />

Fold between 3D periodic tables organized by electron, proton, and neutron shell closures


<img width="600" alt="u-235-decay-chain-image" src="https://github.com/user-attachments/assets/c6ca8753-1588-47ba-a382-990049a932db" />

Explore the decay chain of any nuclide



<img width="600" alt="nuclear-isomer-decay-image" src="https://github.com/user-attachments/assets/5a9fdcd0-b19d-41cb-80da-f43b135956b4" />

Intuitively view decays through paths including metastable nuclei

***

This page is for getting the atlas running on your own computer. Visit the [Nuclide Atlas website](https://nuclideatlas.org/) if you would like to use a hosted instance of this application instead.

Choose **Learn** in the Atlas to explore alpha decay, beta decay, isomeric transitions (IT), proton and neutron emission, and [beta-delayed particle emission](docs/learning-guide.md#how-can-one-arrow-show-two-steps). The [written learning guide](docs/learning-guide.md) offers more questions to explore at your own pace.

## Quickstart

You need [Python](https://www.python.org/downloads/) 3.7 or later and a browser with WebGL 2, which current versions of the major browsers support. There are no packages to install.

1. **Get the files.** On the GitHub page, choose **Code → Download ZIP** and unpack it, or use Git:

   ```sh
   git clone https://github.com/caleb-the-crab/nuclide-atlas.git
   ```

2. **Start the server.** Open a terminal in the folder that contains this README and run:

   ```sh
   python -m http.server 4173 --bind 127.0.0.1 --directory public
   ```

   If `python` is not found, try `python3` or `py`.

3. **Open the atlas** at <http://127.0.0.1:4173/>.

Leave the terminal open while you use the atlas. Press **Ctrl+C** there to stop it.

The server accepts connections only from your own computer. The atlas works offline, apart from links to outside reading.

## Find your way around

| To do this | Use |
| --- | --- |
| Find a nuclide | Press **/** and type a name, symbol or isotope, such as `C-14` |
| See its details and decay paths | Select its cube. Follow a destination or expand the chevron beside it for energy and feeding details |
| Explain a decay arrow | Choose the information button beside a symbol under **Decay branches** or **Parent states**. Try **β−n** and **EC/β+p** in the **O-16** record |
| Start or resume a lesson | Open **Learn** in the header. **Restore example** brings the lesson’s prepared view back |
| Rotate, pan, zoom | Drag, right-drag, scroll. On a touchscreen, drag with one finger, drag with two, pinch |
| Compare the states of one nuclide | Select a turquoise-edged cube in a table, then select a cube in its stack or use the state buttons and **Compare states** in the panel |
| Find an isomer | Search for `Tc-99m`, `180mTa` or `Hf-178m2`. When several isomers match, compare energies and half-lives and choose one |
| Share an exploration | Choose **Share** in the header and copy **Current view** or the permanent link for the selected state |
| Change what cube colours mean | Choose **Colour** in the legend. Use the book beside it for examples |
| Switch between the chart and a periodic table | Move the slider between **Segrè chart** and **Periodic table** |
| See the original face-on chart | Choose **Segrè chart**, set **Ground states** and press **R** |
| Limit the population | Choose **Stable**, **Ground states**, **Isomers** or **Abundance**. On small screens open **Filters** first |
| Adjust what is drawn | Use **Layers** for visibility and **Appearance** for size, spacing, depth and arrows |
| Clear the selection and reset the view | Press **R** |

**Help**, at the top right, explains the symbols without leaving the app. Focus the chart with Tab to pan with arrow keys, rotate with Shift and arrow keys, or zoom with + and −.

During a lesson, choose **Explore** to keep the question in view, or minimise the lesson and choose **Resume** when you’re ready. **Finish** and the drawer’s close button restore the previous exploration with playback paused. Only the last lesson and passage are saved in your browser. If local storage is unavailable, you can still resume until you reload the page.

**Share** captures the instant you open it. A shared transformation opens paused. For a worksheet you can also write a short link such as [Tc-99m](https://nuclideatlas.org/?nucleus=Tc-99m) or [stable ground states on the Segrè chart](https://nuclideatlas.org/?layout=chart&states=ground&stability=stable). See [Sharing views](docs/sharing.md) for teaching examples, local links and the URL format.

Presets replace the current filters. Select the active preset again or choose **Clear filters** to restore all states and branches. Use **More filters** (or **Filters** on smaller screens) to combine state, half-life and branch criteria. Stable includes observationally stable Ta-180m. Abundance means the dataset records a natural abundance for that state.

The target icon beside the nuclide name centres the view. On a phone, collapse the panel to its heading to see more of the chart. Expanded reference sections stay open as you compare nuclei until you close them or reload the page.

### Explore an isomer

Search for **Mo-99** and follow its main β− branch to **Tc-99m**. Follow the turquoise **IT** arrow to **Tc-99**. Compare the half-lives and the proton and neutron counts. Then search for **Ta-180m** and compare it with its short-lived ground state. The [isomer lesson](docs/learning-guide.md#why-can-an-excited-state-last-so-long) explains what makes these paths different.

On the Segrè chart, depth shows the isomer index. In a table, the isomers normally fold into the ground cube. Selected stacks and states on the highlighted path stay open. Click empty space or press **Esc** to close them. Choose **Colour → Isomer index** to open all visible stacks.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| A message asking you to start a local web server | You opened `index.html` directly. Follow steps 2 and 3 above. |
| "Address already in use", or a permission error for the port | Replace `4173` with another number, such as `4180`, in both the command and the address. |
| A list of files, or a 404 error | Stop the server and start it again from the folder that contains this README. |
| "The atlas could not load" | Check that `public/data.json` exists. Then update your browser and turn on hardware acceleration, or try another browser. |

## Learn more

- [Learning guide](docs/learning-guide.md): hands-on lessons on isotopes, decay, half-life, energy and nuclear shells.
- [Data and display notes](docs/data.md): where the numbers come from and how the atlas selects, calculates and draws them.
- [NUBASE2026 migration record](docs/nubase2026-data-migration.md) covers the updated dataset, verification steps and remaining review.

## Change or share the atlas

- **Text and styles:** edit [public/index.html](public/index.html) or [public/style.css](public/style.css), then refresh the browser.
- **JavaScript:** edit the files in [src](src/). With Node.js 22, run `npm ci` once, then `npm test` and `npm run build` after your changes. The build writes `public/app.js`.
- **Lessons** · [Author a passage, prepare an exploration and attach a contextual explanation](docs/authoring-lessons.md).
- **Data:** run `python -X utf8 tools/prepare.py` with Python 3.10 or later to rebuild `public/data.json` from the [source files](raw/).
- **Hosting:** upload everything in `public/`, including the licence files, to any static web host.

The project code uses the [MIT licence](LICENSE.md). Licences for the bundled fonts, libraries and element data are in [public](public/).
