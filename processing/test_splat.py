import json
import tempfile
import types
import unittest
from pathlib import Path

import numpy as np

from reconstruct import gravity_alignment
from splat import gaussian_count, train_splat

HEADER = 'ply\nformat binary_little_endian 1.0\nelement vertex {count}\n' + ''.join(
    f'property float {name}\n' for name in ('x', 'y', 'z', 'f_dc_0', 'f_dc_1', 'f_dc_2', 'opacity', 'scale_0', 'scale_1', 'scale_2', 'rot_0', 'rot_1', 'rot_2', 'rot_3'))


def make_job(root, stage='sparse-model-ready'):
    job = Path(root) / 'job'
    (job / 'colmap-model').mkdir(parents=True)
    for name in ('cameras.bin', 'images.bin', 'points3D.bin'):
        (job / 'colmap-model' / name).write_bytes(b'x')
    (job / 'images').mkdir()
    for i in range(3):
        (job / 'images' / f'{i:05d}.jpg').write_bytes(b'jpg')
    (job / 'job.json').write_text(json.dumps({'stage': stage}), encoding='utf-8')
    return job


def fake_trainer(count=5, code=0):
    calls = []

    def run(command):
        calls.append(command)
        dataset = Path(command[1])
        assert (dataset / 'sparse' / '0' / 'cameras.bin').is_file()
        assert len(list((dataset / 'images').glob('*.jpg'))) == 3
        out = Path(command[command.index('--export-path') + 1]) / command[command.index('--export-name') + 1]
        if count is not None:
            out.write_bytes((HEADER.format(count=count) + 'end_header\n').encode() + b'\0' * 56 * count)
        return types.SimpleNamespace(returncode=code)
    return run, calls


class SplatTests(unittest.TestCase):
    def test_trains_and_records_result(self):
        with tempfile.TemporaryDirectory() as root:
            job = make_job(root)
            run, calls = fake_trainer(count=5)
            status = train_splat(job, ['brush'], steps=2000, run=run)
            self.assertEqual(status['stage'], 'splat-ready')
            self.assertEqual(status['splat']['gaussians'], 5)
            self.assertIn('--total-steps', calls[0])
            self.assertTrue((job / 'homeguard-splat.ply').is_file())
            self.assertFalse((job / 'splat-dataset').exists())
            self.assertEqual(json.loads((job / 'job.json').read_text())['stage'], 'splat-ready')

    def test_refuses_unfinished_job_and_overwrite(self):
        with tempfile.TemporaryDirectory() as root:
            job = make_job(root, stage='estimating-poses')
            with self.assertRaisesRegex(ValueError, 'finished sparse'):
                train_splat(job, ['brush'], run=fake_trainer()[0])
        with tempfile.TemporaryDirectory() as root:
            job = make_job(root)
            (job / 'homeguard-splat.ply').write_bytes(b'')
            with self.assertRaisesRegex(ValueError, 'never overwritten'):
                train_splat(job, ['brush'], run=fake_trainer()[0])

    def test_trainer_failures_are_recorded(self):
        for run, message in ((fake_trainer(code=3)[0], 'code 3'), (fake_trainer(count=None)[0], 'without writing')):
            with tempfile.TemporaryDirectory() as root:
                job = make_job(root)
                with self.assertRaisesRegex(ValueError, message):
                    train_splat(job, ['brush'], steps=2000, run=run)
                status = json.loads((job / 'job.json').read_text())
                self.assertEqual(status['stage'], 'splat-failed')

    def test_point_cloud_is_not_a_splat(self):
        with self.assertRaisesRegex(ValueError, 'not a Gaussian'):
            gaussian_count('ply\nelement vertex 9\nproperty float x\nproperty float y\nproperty float z\n')
        self.assertEqual(gaussian_count(HEADER.format(count=12)), 12)


class GravityTests(unittest.TestCase):
    def test_tilted_cameras_become_level_and_centered(self):
        tilt = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], dtype=float)  # world up was +Z
        downs = [tilt @ np.array([0.05 * i, -1.0, 0.0]) for i in range(-2, 3)]
        centers = [[2, 3, 4], [4, 3, 4]]
        rotation, translation = gravity_alignment(downs, centers)
        np.testing.assert_allclose(rotation @ (tilt @ np.array([0, 1.0, 0])), [0, 1, 0], atol=1e-9)
        np.testing.assert_allclose(rotation @ np.array([3, 3, 4]) + translation, [0, 0, 0], atol=1e-9)
        np.testing.assert_allclose(rotation @ rotation.T, np.eye(3), atol=1e-9)

    def test_upside_down_frame_flips(self):
        rotation, _ = gravity_alignment([[0, 1.0, 0]], [[0, 0, 0]])
        np.testing.assert_allclose(rotation @ np.array([0, -1.0, 0]), [0, 1, 0], atol=1e-9)

    def test_inconsistent_orientation_fails(self):
        with self.assertRaisesRegex(ValueError, 'consistent up'):
            gravity_alignment([[0, 1.0, 0], [0, -1.0, 0]], [[0, 0, 0], [1, 0, 0]])


if __name__ == '__main__':
    unittest.main()
