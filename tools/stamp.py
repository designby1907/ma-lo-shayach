"""Run before every push: puts a fingerprint of each script and stylesheet in its address,
so a phone never mixes a new page with an old file it still remembers."""
import hashlib, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
for page in ("index.html", "camera.html"):
    p = root / page
    def stamp(m):
        f = root / m[2]
        return f'{m[1]}{m[2]}?v={hashlib.sha256(f.read_bytes()).hexdigest()[:8]}"'
    text = re.sub(r'((?:src|href)=")([\w./-]+\.(?:js|css))(?:\?v=\w+)?"', stamp, p.read_text())
    p.write_text(text)
    print(page, len(re.findall(r"\?v=", text)), "files stamped")
