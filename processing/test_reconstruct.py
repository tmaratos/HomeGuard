import tempfile
import unittest
import zipfile
from pathlib import Path
from PIL import Image
from reconstruct import prepare_images


class InputTests(unittest.TestCase):
    def test_insufficient_images_fail(self):
        with tempfile.TemporaryDirectory() as root:
            root = Path(root)
            source = root / 'source'
            source.mkdir()
            with self.assertRaisesRegex(ValueError, 'three'):
                prepare_images(source, root / 'images')

    def test_zip_paths_are_not_used_for_extraction(self):
        with tempfile.TemporaryDirectory() as root:
            import io
            root = Path(root)
            buf = io.BytesIO()
            Image.new('RGB', (20, 20)).save(buf, format='JPEG')
            bundle = root / 'frames.zip'
            with zipfile.ZipFile(bundle, 'w') as archive:
                for i in range(3):
                    archive.writestr(f'images/../../escape-{i}.jpg', buf.getvalue())
            records = prepare_images(bundle, root / 'images')
            self.assertEqual(len(records), 3)
            self.assertEqual(len(list((root / 'images').glob('*.jpg'))), 3)
            self.assertFalse((root / 'escape-0.jpg').exists())


if __name__ == '__main__':
    unittest.main()
