"""Keep all WebView assets (including licensed fonts) out of CI artifacts.

The Android build supplies only compiled resources, DEX and package metadata.
Reassemble privately with the matching local assets, checking the tested APK hash.
"""
from hashlib import sha256
import json
from pathlib import Path
import struct
import sys
import zipfile
import zlib


def export_android(apk, folder):
    data = apk.read_bytes()
    pieces, android, start = [], bytearray(), 0
    with zipfile.ZipFile(apk) as package:
        for info in sorted(package.infolist(), key=lambda i: i.header_offset):
            if not info.filename.startswith("assets/"):
                if info.filename.lower().endswith((".ttf", ".woff", ".woff2", ".otf")):
                    raise ValueError("Unexpected font outside the asset directory")
                continue
            # Keep ZIP headers and offsets but omit each complete asset payload.
            header = info.header_offset
            pos = header + 30 + sum(struct.unpack_from("<HH", data, header+26))
            android.extend(data[start:pos])
            pieces.append([len(android), info.filename[7:], info.compress_type])
            start = pos + info.compress_size
        android.extend(data[start:])
        font = package.read("assets/IRANSansX-Regular.ttf")
        if not font or font in android or zlib.compress(font)[2:-4] in android:
            raise ValueError("Refusing to export font data")
    folder.mkdir(parents=True, exist_ok=True)
    (folder/"android.bin").write_bytes(android)
    (folder/"metadata.json").write_text(json.dumps({"sha256": sha256(data).hexdigest(), "assets": pieces}))


def assemble(folder, assets):
    meta = json.loads((folder/"metadata.json").read_text())
    android = (folder/"android.bin").read_bytes()
    result, start = bytearray(), 0
    for end, name, method in meta["assets"]:
        if Path(name).name != name or method not in (zipfile.ZIP_DEFLATED, zipfile.ZIP_STORED):
            raise ValueError("Unsupported asset")
        payload = (assets/name).read_bytes()
        result.extend(android[start:end])
        result.extend(zlib.compress(payload, 6)[2:-4] if method == zipfile.ZIP_DEFLATED else payload)
        start = end
    result.extend(android[start:])
    if sha256(result).hexdigest() != meta["sha256"]:
        raise ValueError("Local inputs differ from the tested APK")
    return result


if __name__ == "__main__":
    task, folder, apk, assets = sys.argv[1:]
    folder, apk, assets = Path(folder), Path(apk), Path(assets)
    if task == "export":
        export_android(apk, folder)
        assemble(folder, assets)
    elif task == "assemble":
        apk.write_bytes(assemble(folder, assets))
    else:
        sys.exit("Use export or assemble, followed by the component directory, APK and local assets")
