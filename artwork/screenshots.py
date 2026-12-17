"""Prepare README screenshots from the isolated DSH browser fixtures."""
from pathlib import Path
from argparse import ArgumentParser
from PIL import Image

here = Path(__file__).resolve().parent
parser = ArgumentParser(description=__doc__)
parser.add_argument("--input", type=Path, default=here.parent / "dist")
parser.add_argument("--out", type=Path, default=here / "build" / "screenshots")
args = parser.parse_args()
args.out.mkdir(parents=True, exist_ok=True)
views = {
    "network-day": "network-wide",
    "network-night": "network-wide-night",
    "worldlines": "line-map",
    "forecast": "plan-result",
    "atlas": "orbits-night",
}
for key, source in views.items():
    with Image.open(args.input / f"dsh-{source}.png") as original:
        image = original.convert("RGB")
        if key == "atlas":
            # Trim the host's chat composer below the chart.
            image = image.crop((0, 0, image.width, int(image.height * 0.88)))
        image.save(args.out / f"{key}.png", optimize=True)
