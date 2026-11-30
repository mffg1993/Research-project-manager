"""Package the shared extension sources for Chrome, Firefox, and Safari.

Usage: python3 tools/build_extensions.py [--output /path/to/build]
"""

import argparse
import json
from pathlib import Path
import shutil
import zipfile

ROOT = Path(__file__).resolve().parent.parent
SOURCE_FILES = [
    "app.js", "arxiv.js", "background.js", "backup.js", "bib_import.js",
    "conflicts.js", "duplicates.js", "features.js", "github.js",
    "index.html", "manifest.json", "project_order.js", "settings.js",
    "style.css",
]


def package(browser: str, output: Path) -> Path:
    folder = output / f"research-project-manager-{browser}"
    folder.mkdir(parents=True, exist_ok=True)
    for name in SOURCE_FILES:
        source = ROOT / name
        target = folder / name
        if name.endswith(".js") and browser != "chrome":
            # Firefox's and Safari's browser namespace consistently returns
            # promises. The Chrome source uses its native chrome namespace.
            target.write_text(source.read_text(encoding="utf-8").replace("chrome.", "browser."), encoding="utf-8")
        else:
            shutil.copyfile(source, target)

    manifest_path = folder / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    if browser == "firefox":
        manifest["background"] = {"scripts": ["background.js"]}
        manifest["browser_specific_settings"] = {
            "gecko": {
                "id": "research-project-manager@mffg1993.github.io",
                "strict_min_version": "128.0",
                "data_collection_permissions": {
                    "required": ["authenticationInfo", "personallyIdentifyingInfo"],
                },
            }
        }
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    archive = output / f"research-project-manager-{browser}.zip"
    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED) as zip_file:
        for name in SOURCE_FILES:
            zip_file.write(folder / name, name)
    return archive


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "dist")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for browser in ("chrome", "firefox", "safari"):
        print(package(browser, args.output))


if __name__ == "__main__":
    main()
