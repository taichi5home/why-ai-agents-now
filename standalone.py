"""Write an offline copy of the slide deck to standard output."""
import base64
import mimetypes
import re
from pathlib import Path

root = Path(__file__).parent


def embed(match):
    path = root / match[0]
    mime = mimetypes.guess_type(path)[0]
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{data}"


html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "style.css").read_text(encoding="utf-8")
js = (root / "main.js").read_text(encoding="utf-8")
license_text = (root / "assets/OFL.txt").read_text(encoding="utf-8")
html = re.sub(r'  <(?:meta property="og:image"|link rel="preload"|script src=).*\n', "", html)
html = html.replace('<link rel="stylesheet" href="style.css">',
                    f"<style>/*\n{license_text}*/\n{css}</style>")
html = html.replace("</body>", f"<script>\n{js}</script>\n</body>")
print(re.sub(r"assets/[\w.-]+\.(?:webp|woff2|svg)", embed, html))
