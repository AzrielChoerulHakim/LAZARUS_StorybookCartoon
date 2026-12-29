"""Check all published local assets, anchor targets and build wiring."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET
import re
import struct
import sys

root = Path(sys.argv[1] if len(sys.argv)>1 else ".")
assets = sorted((root / "assets").rglob("*.svg"))
assert len(assets) == 9, f"Expected original 9 illustrations; found {len(assets)}"
for asset in assets:
    tree = ET.parse(asset)
    assert tree.getroot().tag == "{http://www.w3.org/2000/svg}svg", asset
    assert "viewBox" in tree.getroot().attrib, asset
    print("Valid SVG:", asset)
expected_world = {"morning", "journey", "workshop", "twilight"}
images = sorted((root / "assets/world").glob("*.webp"))
assert {p.stem for p in images} == expected_world
for image in images:
    data = image.read_bytes()
    assert data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    assert struct.unpack("<I", data[4:8])[0] + 8 == len(data)
    assert 1000 < len(data) < 600_000, (image, len(data))
    print("Valid WebP container:", image, len(data))
for name in expected_world:
    assert (root / "assets/small" / (name+".webp")).read_bytes()[8:12] == b"WEBP"
for font in ("fraunces-bold", "fraunces-italic", "nunito-regular", "nunito-bold"):
    assert (root / "assets/fonts" / (font + ".woff2")).read_bytes()[:4] == b"wOF2"
for family in ("fraunces","nunito"):
    assert "SIL OPEN FONT LICENSE" in (root / "assets/fonts" / (family+"-OFL.txt")).read_text()

class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.anchors = []
        self.links = set()
        self.project_count = 0
        self.chapter_ids = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            assert a["id"] not in self.ids, "Duplicate ID "+a["id"]
            self.ids.add(a["id"])
        if tag == "section" and "chapter" in a.get("class","").split():
            self.chapter_ids.append(a["id"])
        if tag == "article" and "project" in a.get("class","").split():
            self.project_count += 1
        if tag == "img":
            assert "alt" in a and int(a["width"]) > 0 and int(a["height"]) > 0
        for key, value in attrs:
            if key not in ("src", "href") or not value:
                continue
            url = urlsplit(value)
            if key=="href":
                self.links.add(value)
            if url.scheme or url.netloc:
                continue
            if url.fragment and not url.path: self.anchors.append(url.fragment)
            if url.path: assert (root / url.path).is_file(), f"Missing runtime asset: {url.path}"
parser=References()
parser.feed((root/"index.html").read_text(encoding="utf-8"))
assert parser.chapter_ids == ["home","about","process","work","contact"]
assert parser.project_count == 3
assert all(x in parser.ids for x in parser.anchors), parser.anchors
assert "https://lazaruscorp.xyz/" in parser.links
assert "https://lazaruscorp.xyz/#desain" in parser.links
for css in [root/"style.css", *sorted((root/"src/styles").glob("*.css"))]:
    for ref in re.findall(r'url\(["\']?([^)"\']+)["\']?\)',css.read_text()):
        assert (css.parent/ref).resolve().is_file(), (css,ref)
for js in [root/"app.js", *sorted((root/"src/core").glob("*.js"))]:
    for ref in re.findall(r"from\s+['\"]([^'\"]+)['\"]",js.read_text()):
        assert (js.parent/ref).resolve().is_file(), (js,ref)
print("All local runtime references, chapter anchors, original projects, fonts and CTA links exist.")
