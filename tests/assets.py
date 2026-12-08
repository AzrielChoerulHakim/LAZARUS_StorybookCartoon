"""Validate every published local SVG and referenced runtime asset."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET
import sys

root = Path(sys.argv[1] if len(sys.argv)>1 else ".")
assets = sorted((root / "assets").glob("*.svg"))
assert len(assets) == 7, f"Expected 7 illustrations; found {len(assets)}"
for asset in assets:
    try:
        tree = ET.parse(asset)
    except ET.ParseError as exc:
        raise SystemExit(f"Invalid SVG {asset}: {exc}") from exc
    assert tree.getroot().tag == "{http://www.w3.org/2000/svg}svg", asset
    assert "viewBox" in tree.getroot().attrib, asset
    print("Valid SVG:", asset)
class References(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key not in ("src", "href") or not value:
                continue
            url = urlsplit(value)
            if url.scheme or url.netloc or not url.path:
                continue
            path = root / url.path
            assert path.is_file(), f"Missing runtime asset: {path}"
References().feed((root / "index.html").read_text(encoding="utf-8"))
print("All local runtime references exist.")
