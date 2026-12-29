# Nuclide Atlas

Nuclide Atlas is an interactive 3D chart of atomic nuclei that runs in your browser. Search for a nuclide, follow its radioactive decay and fold the chart into a periodic table. It covers 3,402 ground-state records across 118 elements.

<img width="480" height="270" alt="output000" src="https://github.com/user-attachments/assets/53ebb292-add7-4720-ab3d-e13aa9c266cc" />

This page is for getting the atlas running on your own computer. Visit the [Nuclide Atlas website](https://atlas.binder.casa) if you would like to use a hosted instance of this application instead.

To learn the physics with it, open the [learning guide](docs/learning-guide.md) and follow along with the Atlas open in another browser window.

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
| See its details and decay paths | Select its cube |
| Rotate, pan, zoom | Drag, right-drag, scroll. On a touchscreen, drag with one finger, drag with two, pinch |
| Switch between the flat chart and a periodic table | Move the slider between **Segrè chart** and **Periodic table** |
| Show less | Open **Layers** or **Filters** |
| Clear the selection and reset the view | Press **R** |

**Guide**, at the top right, explains the symbols without leaving the app.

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

## Change or share the atlas

- **Text and styles:** edit [public/index.html](public/index.html) or [public/style.css](public/style.css), then refresh the browser.
- **JavaScript:** edit the files in [src](src/). With Node.js 22, run `npm ci` once, then `npm test` and `npm run build` after your changes. The build writes `public/app.js`.
- **Data:** run `python -X utf8 tools/prepare.py` with Python 3.10 or later to rebuild `public/data.json` from the [source files](raw/).
- **Hosting:** upload everything in `public/`, including the licence files, to any static web host.

The project code uses the [MIT licence](LICENSE.md). Licences for the bundled fonts, libraries and element data are in [public](public/).
