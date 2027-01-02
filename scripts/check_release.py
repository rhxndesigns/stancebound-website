#!/usr/bin/env python3
"""Static checks for the website release. No network, customer records, or payment requests."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import re, sys, json, subprocess, tempfile

ROOT = Path(__file__).resolve().parents[1]
PAGES = ["index.html", "admin/index.html", "pay/index.html", "garage/index.html",
         "areas-covered/index.html", "headlight-restoration/index.html", "mobile-valeting-llanelli/index.html"]
ORIGINS = {"stancebound.com", "www.stancebound.com"}
ASSET_LINKS = {"stylesheet", "icon", "manifest", "preload", "apple-touch-icon"}
errors = []
checked = set()
class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=False)
        self.path = path
        self.code = None
        self.script_type = None
        self.scripts = []
    def asset(self, raw):
        if not raw or raw.startswith(("data:", "blob:", "#", "javascript:")):
            return
        url = urlsplit(raw)
        if url.scheme and url.scheme not in ("http", "https"): return
        if url.netloc and url.hostname not in ORIGINS: return
        name = unquote(url.path)
        if not name: return
        target = ROOT / name.lstrip("/") if name.startswith("/") else self.path.parent / name
        target = target.resolve()
        if not target.is_relative_to(ROOT): errors.append(f"{self.path.relative_to(ROOT)}: asset escapes root"); return
        if not target.is_file():
            errors.append(f"{self.path.relative_to(ROOT)}: missing asset {target.relative_to(ROOT)}")
        else: checked.add(target)
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("img", "source", "video", "audio", "script"):
            self.asset(a.get("src"))
            if tag == "video": self.asset(a.get("poster"))
            if tag == "img" and a.get("srcset") and not a["srcset"].startswith("data:"):
                for variant in a["srcset"].split(","): self.asset(variant.strip().split()[0] if variant.strip() else "")
        if tag == "link" and set(a.get("rel", "").split()) & ASSET_LINKS:
            self.asset(a.get("href"))
        if tag == "script" and not a.get("src"):
            self.code = []
            self.script_type = a.get("type", "").split(";")[0].strip().lower()
    def handle_data(self, data):
        if self.code is not None: self.code.append(data)
    def handle_endtag(self, tag):
        if tag == "script" and self.code is not None:
            self.scripts.append((self.script_type, "".join(self.code))); self.code = None
def syntax(path, text, module=False):
    with tempfile.TemporaryDirectory() as temp:
        f = Path(temp)/("script.mjs" if module else "script.js"); f.write_text(text)
        result = subprocess.run(["node", "--check", str(f)], capture_output=True, text=True)
        if result.returncode: errors.append(f"{path}: JavaScript syntax check failed (see local node --check)")
for route in PAGES:
    path = ROOT / route
    if not path.is_file():
        errors.append(f"missing required page {route}"); continue
    p = Page(path); p.feed(path.read_text(errors="strict"))
    for i, (kind, body) in enumerate(p.scripts):
        if kind in ("", "module", "text/javascript", "application/javascript") and body.strip():
            syntax(f"{route} inline script {i+1}", body, kind=="module")
        elif kind == "application/ld+json":
            try: json.loads(body)
            except ValueError: errors.append(f"{route}: invalid structured data JSON")
# A few critical assets are loaded dynamically rather than in HTML tags.
for dynamic in ("garage/stancebound_garage_hd.glb", "garage/gtr_ultra.glb"):
    if not (ROOT/dynamic).is_file() or (ROOT/dynamic).stat().st_size < 12: errors.append(f"missing or empty {dynamic}")
    elif (ROOT/dynamic).read_bytes()[:4] != b"glTF": errors.append(f"invalid GLB header {dynamic}")
for photo in re.findall(r'"(/images/projects/[^"]+\.webp)"', (ROOT/"index.html").read_text()):
    if not (ROOT/photo.lstrip("/")).is_file(): errors.append(f"missing dynamic gallery asset {photo}")
for name in ("vendor/supabase-browser-2.121.0.mjs", "vendor/supabase-sdk-bootstrap-v1.js", "fonts/cinzel/cinzel-latin-v26.woff2", "fonts/cinzel/cinzel-latin-ext-v26.woff2"):
    p = ROOT / name
    if not p.is_file() or not p.stat().st_size: errors.append(f"missing required release asset {name}")
    else: checked.add(p)
for asset in checked:
    if asset.suffix in (".js", ".mjs"):
        syntax(str(asset.relative_to(ROOT)), asset.read_text(), asset.suffix == ".mjs" or bool(re.search(r"(?m)^\s*(?:import|export)\s", asset.read_text())))
for name in ("robots.txt", "sitemap.xml", "manifest.webmanifest", "admin/manifest.webmanifest"):
    if not (ROOT/name).is_file(): errors.append(f"missing {name}")
for name in ("manifest.webmanifest", "admin/manifest.webmanifest"):
    if (ROOT/name).is_file():
        try: json.loads((ROOT/name).read_text())
        except ValueError: errors.append(f"{name}: invalid JSON")
if errors:
    print("\n".join(sorted(set(errors))), file=sys.stderr);sys.exit(1)
print(f"Verified {len(PAGES)} HTML routes, {len(checked)} first-party assets and active scripts.")

