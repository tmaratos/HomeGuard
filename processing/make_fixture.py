"""Generate overlapping synthetic views for pipeline verification; not home data."""
from pathlib import Path
import random
import numpy as np
from PIL import Image


def create_fixture(folder):
    folder.mkdir(parents=True, exist_ok=False)
    rng = np.random.default_rng(42)
    objects = []
    for _ in range(180):
        x, y, z = rng.uniform(-3, 3), rng.uniform(-2, 2), rng.uniform(4, 10)
        texture = rng.integers(0, 256, (24, 24, 3), dtype=np.uint8)
        objects.append((x, y, z, Image.fromarray(texture)))
    for index in range(9):
        camera_x = -.6 + index * .15
        image = Image.new('RGB', (1000, 750), (35, 35, 35))
        for x, y, z, texture in sorted(objects, key=lambda o: -o[2]):
            u, v = 500 + 800 * (x-camera_x)/z, 375 + 800*y/z
            size = max(12, round(800*.3/z))
            patch = texture.resize((size, size), Image.Resampling.BICUBIC)
            image.paste(patch, (round(u-size/2), round(v-size/2)))
        image.save(folder / f'view-{index:02d}.jpg', quality=98)


if __name__ == '__main__':
    import sys
    create_fixture(Path(sys.argv[1]))
