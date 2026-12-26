"""Install the actual RemoteViews renders from WidgetShots.java or its CI artifact."""
import argparse
from pathlib import Path
from struct import unpack
from zipfile import ZipFile

app = Path(__file__).resolve().parents[1] / "app"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("archive", nargs="?", type=Path, help="WidgetShots.zip (default: app/build/rendered/)")
args = parser.parse_args()
sizes = {"preview_deck.png": (930, 432), "preview_voice.png": (714, 204), "preview_lists.png": (930, 204)}
if args.archive:
    with ZipFile(args.archive) as source:
        images = {name: source.read(name) for name in sizes}
else:
    images = {name: (app / "build/rendered" / name).read_bytes() for name in sizes}
for name, data in images.items():
    if not data.startswith(b"\x89PNG\r\n\x1a\n") or unpack(">II", data[16:24]) != sizes[name]:
        raise ValueError(f"Unexpected widget image or size: {name}")
for name, data in images.items():
    (app / "src/main/res/drawable-nodpi" / name).write_bytes(data)
