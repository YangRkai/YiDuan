"""Build the GitHub Pages site from an explicit, book-free asset allowlist."""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "_site"
ASSETS = (
    "index.html", "app.js", "book.js", "clipboard.js", "core.js",
    "icon.svg", "prompt.js", "runtime.js", "storage.js", "style.css",
)


def build(output=OUTPUT):
    output = Path(output)
    if output.exists() and any(output.iterdir()):
        raise FileExistsError(f"Refusing to overwrite non-empty output directory: {output}")
    output.mkdir(parents=True, exist_ok=True)
    for name in ASSETS:
        shutil.copy2(ROOT / "dist" / name, output / name)
    (output / ".nojekyll").touch()
    return output


if __name__ == "__main__":
    build()
