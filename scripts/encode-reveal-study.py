"""Encode actual browser captures as a compact motion review. Requires Pillow."""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
folder = root / ".preview-logs" / "reveal-studies"
paths = sorted((folder / "frames").glob("*.png"))
if len(paths) != 55:
    raise RuntimeError("Run capture-reveal-studies.mjs first.")
palette = Image.open(paths[-1]).convert("RGB").quantize(colors=128)
frames = [Image.open(path).convert("RGB").quantize(palette=palette) for path in paths]
durations = [100] * len(frames)
durations[-1] = 1600
target = folder / "four-reveal-studies.gif"
frames[0].save(target, save_all=True, append_images=frames[1:], duration=durations,
               loop=0, optimize=True, disposal=1)
print(f"Saved {target.name}, {target.stat().st_size:,} bytes")
