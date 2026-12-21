"""Stage the audited runtime asset allowlist into an empty output directory."""

import argparse
import json
from pathlib import Path, PurePosixPath
from shutil import copy2


ROOT = Path(__file__).resolve().parents[1]


def stage_assets(destination: Path) -> int:
    destination = destination.resolve()
    if destination.is_relative_to(ROOT):
        raise ValueError("Use an output directory outside the repository.")
    if destination.exists() and (not destination.is_dir() or any(destination.iterdir())):
        raise ValueError("Use a new or empty output directory.")

    registry = json.loads((ROOT / "ASSET_REGISTRY.json").read_text(encoding="utf-8"))
    allowlist = registry["publication"]["allowlist"]
    if len(set(allowlist)) != len(allowlist):
        raise ValueError("The asset registry has duplicate publication paths.")

    files = []
    for name in allowlist:
        relative = PurePosixPath(name)
        if not relative.parts or relative.parts[0] != "assets" or ".." in relative.parts:
            raise ValueError(f"Invalid public asset path: {name}")
        if "\\" in name or ":" in name or relative.suffix.lower() not in {
            ".glb", ".webp", ".mp4", ".mjs", ".json", ".jpg", ".png",
        }:
            raise ValueError(f"Invalid public asset type: {name}")
        source = (ROOT / relative).resolve()
        if not source.is_relative_to(ROOT / "assets") or not source.is_file():
            raise ValueError(f"Public asset is missing: {name}")
        files.append((source, destination / relative))

    destination.mkdir(parents=True, exist_ok=True)
    for source, target in files:
        target.parent.mkdir(parents=True, exist_ok=True)
        copy2(source, target)
    return len(files)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    options = parser.parse_args()
    try:
        count = stage_assets(options.destination)
    except (OSError, ValueError) as error:
        parser.exit(1, f"{error}\n")
    print(f"Staged {count} runtime assets in {options.destination.resolve()}")
