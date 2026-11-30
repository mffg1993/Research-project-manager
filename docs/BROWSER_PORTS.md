# Firefox and Safari test builds

Run `python3 tools/build_extensions.py` from the repository root. It creates `dist/research-project-manager-{chrome,firefox,safari}.zip` and matching unpacked folders. Each ZIP has `manifest.json` at its root. The Chrome repository manifest remains loadable directly. Firefox uses `background.scripts` because Firefox does not support `background.service_worker`; Safari uses the shared Manifest V3 service worker. Firefox and Safari packages switch extension API calls to the promise-based `browser` namespace. Do not copy the Firefox manifest over the Chrome installation.

## Firefox desktop

Open `about:debugging#/runtime/this-firefox`, select **Load Temporary Add-on**, and choose `manifest.json` in `dist/research-project-manager-firefox`. Temporary add-ons disappear on restart. For a persistent install, submit the package for signing through Firefox's add-on developer service; use the same Gecko ID on updates. Firefox 128 or newer is required by the optional arXiv host permission. The Firefox manifest declares the GitHub token and collaborator identity data that optional GitHub sync may transmit; users can leave sync disconnected. Export a backup from the old browser and import it in Firefox, or set up the same private GitHub repo after reviewing the sync status. Browser-local storage and tokens do not automatically migrate.

## Safari on macOS

On recent macOS Safari, go to **Safari → Settings → Developer → Add Temporary Extension…** and choose `dist/research-project-manager-safari` or its ZIP. Enable the extension in Safari's Extensions settings. If the Developer tab is hidden, turn on the developer features in Settings → Advanced. A temporary extension is removed after 24 hours or when Safari quits; back up your workspace before closing the browser. To create a persistent macOS or iOS build on a Mac with Xcode, run `xcrun safari-web-extension-packager /path/to/research-project-manager-safari` and test the generated app. The native Apple package cannot be produced in a Linux development environment.

## Checks before sharing a build

1. Open the workspace from the toolbar and create a test project. Reload and verify local persistence, tasks and drag order.
2. Export a JSON backup and import it into a separate test profile. Folder selection may be unavailable; **Save As** should still work.
3. Connect to a test private GitHub repository, sync a project, reopen the extension, and check download and conflict status. Keep a separate backup before connecting a valuable workspace.
4. In **Today in arXiv**, request the optional host permission and try Refresh. Inspect both the feed request and the page error if it fails. The reported arXiv issue is still open in the original Chrome build.

Firefox and Safari have not been exercised on their actual browsers here. In particular, Safari background wakeups, backup downloads, GitHub permissions and arXiv permissions need device checks before calling the port complete.
