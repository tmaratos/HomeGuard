"""Preserve only the exact listing downloads captured from the open gallery."""
import hashlib
import json
from pathlib import Path
import shutil
from PIL import Image, ImageDraw

NAMES = '''048c233792f1eed05bd03368d8a25d57 1152
d044fb70dccf2678c6ccbfbb72ed5816 576
152a1531c116c27179363b919fcfb1c3 576
22c5fec2c32c01980b4aa77123a02c43 960
f93eed40160fefbfb8707d619a73c0b2 576
af1e3110d779f07c48fca7359e5c0127 576
caff1c528ac5969fcafdb552a99cc4f1 960
a1530ad57e34eb2e156d6bbd81239af3 576
56c08c2d31fb7bd5d568740d549bb0a7 576
3345b183b7834059c40471ccdcb51563 960
48f09ad0223e9ee178e42845b4e78d0f 576
c87b8a395e1bef50dc78d4cd3d3cef2f 576
635513a0d90d9aec5fe5b93f3322d026 960
42c3c3ebcbe47a269bbe1ca99051a8c7 576
0d7d66eda59396c2c7480848c1d23d06 576
2586a4fc36b7e4db1d70346a936f0781 960
cfb94f83db71d403c2365a11724845c3 576
38630ab95106355f20f4314ed32cd006 576
61b1829052dbcf4643f7d3673438d184 960
bd4321c5f7bc9299a1f4a36bb70ec582 576
1245ada01482a5808be78e556092a7c9 576
3177e34f5f3dd652d32dc3ec19eea094 960
ffb914ed981fa20539fa9f82130bd272 576
4aa042f19bf5d5e7ed759574367fc2e1 576
cf8597beb86d309c5793c204aefe7d7a 960
e28ac50ff1e91db5e794e306069de7a2 576
964eaf49b9e87345a1f146101bec76d9 576
2ec4a61d40efb7d78c783ba94d125dc3 960
3f361f67aa7fe9a1ffc7c4f9e9d72334 576
7d163601288bc10fb827bd24837bb46a 576
980fc9d78bb7495beebb64021937d55c 960'''

def preserve(downloads, destination):
    destination.mkdir(parents=True, exist_ok=True)
    (destination / 'images').mkdir(exist_ok=True)
    rows = []
    sheet = Image.new('RGB', (1000, 7 * 170), '#071723')
    draw = ImageDraw.Draw(sheet)
    for number, line in enumerate(NAMES.splitlines(), 1):
        photo_hash, width = line.split()
        name = f'{photo_hash}-cc_ft_{width}.webp'
        source = downloads / name
        if not source.is_file():
            raise ValueError(f'Missing download: {source}')
        target = destination / 'images' / f'{number:02d}.webp'
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest() != digest:
            raise ValueError(f'Refusing to replace a different image: {target}')
        shutil.copy2(source, target)
        with Image.open(target) as image:
            image.load()
            size = list(image.size)
            thumb = image.convert('RGB')
            thumb.thumbnail((190, 140))
            x, y = ((number-1) % 5) * 200, ((number-1) // 5) * 170
            sheet.paste(thumb, (x, y+22))
            draw.text((x+5, y+3), str(number), fill='white')
        if hashlib.sha256(target.read_bytes()).hexdigest() != digest:
            raise ValueError('Copy verification failed.')
        rows.append({'number': number, 'file': target.relative_to(destination).as_posix(), 'download': str(source), 'url': f'https://photos.zillowstatic.com/fp/{name}', 'sha256': digest, 'dimensions': size})
    if len({r['sha256'] for r in rows}) != 31:
        raise ValueError('The listing includes duplicate files; review gallery coverage.')
    sheet.save(destination / 'contact-sheet.jpg')
    manifest = {'property': '6409 Shrewsbury Dr, Knoxville, TN 37921', 'usage': 'Local demo reference; not redistributed in public source', 'count': len(rows), 'photos': rows}
    (destination / 'photos.json').write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    print(json.dumps({'copied': len(rows), 'verified': True, 'destination': str(destination)}))

if __name__ == '__main__':
    import sys
    preserve(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())
