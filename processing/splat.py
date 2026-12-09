"""Offline Gaussian splat training for a finished reconstruction job.

Run after processing/reconstruct.py reports sparse-model-ready. It trains a
photorealistic Gaussian splat scene from the same images and camera poses,
using the Brush trainer (https://github.com/ArthurBrussee/brush), which runs on
NVIDIA, AMD and Intel GPUs without a CUDA toolchain. No HTTP server or
external upload: images stay on this machine.
"""
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys

GAUSSIAN_FIELDS = ('x', 'y', 'z', 'f_dc_0', 'f_dc_1', 'f_dc_2', 'opacity', 'scale_0', 'rot_0')
COLMAP_FILES = ('cameras.bin', 'images.bin', 'points3D.bin')


def read_ply_header(path):
    with open(path, 'rb') as stream:
        head = stream.read(64 * 1024)
    end = head.find(b'end_header')
    if not head.startswith(b'ply') or end < 0:
        raise ValueError('Trainer output is not a PLY file.')
    return head[:end].decode('ascii', 'replace')


def gaussian_count(header):
    """Return the vertex count of a 3D Gaussian splat PLY header, or raise."""
    properties = {line.split()[-1] for line in header.splitlines() if line.startswith('property ')}
    missing = [field for field in GAUSSIAN_FIELDS if field not in properties]
    if missing:
        raise ValueError('Trainer output is not a Gaussian splat PLY (missing ' + ', '.join(missing) + ').')
    for line in header.splitlines():
        parts = line.split()
        if parts[:2] == ['element', 'vertex'] and len(parts) == 3 and parts[2].isdigit():
            if int(parts[2]) < 1:
                break
            return int(parts[2])
    raise ValueError('Trainer output contains no Gaussians.')


def find_trainer(explicit=None):
    candidates = [explicit, os.environ.get('HOMEGUARD_BRUSH'), shutil.which('brush'), shutil.which('brush_app')]
    for candidate in candidates:
        if candidate and Path(candidate).is_file():
            return [str(Path(candidate).resolve())]
    raise ValueError('Brush trainer not found. Download brush-app for your system from '
                     'https://github.com/ArthurBrussee/brush/releases, then pass --trainer PATH '
                     'or set HOMEGUARD_BRUSH.')


def prepare_dataset(job, dataset):
    """Lay out images/ and sparse/0/ as one clean COLMAP dataset for the trainer."""
    model = job / 'colmap-model'
    if not all((model / name).is_file() for name in COLMAP_FILES):
        raise ValueError('No aligned COLMAP model in this job. Re-run processing/reconstruct.py into a new output directory first.')
    (dataset / 'sparse' / '0').mkdir(parents=True)
    for name in COLMAP_FILES:
        shutil.copy2(model / name, dataset / 'sparse' / '0' / name)
    (dataset / 'images').mkdir()
    for image in sorted((job / 'images').glob('*.jpg')):
        try:
            os.link(image, dataset / 'images' / image.name)
        except OSError:
            shutil.copy2(image, dataset / 'images' / image.name)


def train_splat(job, trainer, steps=30000, max_splats=1500000, run=subprocess.run):
    job = Path(job)
    status_path = job / 'job.json'
    if not status_path.is_file():
        raise ValueError('No job.json found. Pass the output directory of processing/reconstruct.py.')
    status = json.loads(status_path.read_text(encoding='utf-8'))
    if status.get('stage') not in ('sparse-model-ready', 'splat-failed'):
        raise ValueError(f"Job stage is {status.get('stage')!r}; splat training needs a finished sparse reconstruction.")
    artifact = job / 'homeguard-splat.ply'
    if artifact.exists():
        raise ValueError('This job already has homeguard-splat.ply; existing results are never overwritten.')
    if not 1000 <= steps <= 200000 or not 10000 <= max_splats <= 10000000:
        raise ValueError('Choose 1,000-200,000 steps and 10,000-10,000,000 splats.')

    def stage(value, **details):
        status.update(stage=value, **details)
        status_path.write_text(json.dumps(status, indent=2), encoding='utf-8')
        print(value, flush=True)

    try:
        stage('preparing-splat-dataset')
        dataset, training = job / 'splat-dataset', job / 'splat-training'
        for folder in (dataset, training):
            if folder.exists():
                shutil.rmtree(folder)
        prepare_dataset(job, dataset)
        training.mkdir()
        stage('training-splats', splatSteps=steps)
        result = run([*trainer, str(dataset), '--total-steps', str(steps), '--export-every', str(steps),
                      '--export-path', str(training), '--export-name', 'splat.ply',
                      '--max-splats', str(max_splats)])
        if result.returncode != 0:
            raise ValueError(f'Trainer exited with code {result.returncode}.')
        output = training / 'splat.ply'
        if not output.is_file():
            raise ValueError('Trainer finished without writing splat.ply.')
        count = gaussian_count(read_ply_header(output))
        shutil.move(output, artifact)
        shutil.rmtree(dataset)
        stage('splat-ready', splat={
            'artifact': artifact.name, 'gaussians': count, 'steps': steps, 'trainer': 'brush',
            'frame': 'Same aligned frame as homeguard.ply: +Y up, origin at mean camera position',
            'limitations': ['Photorealistic appearance only where cameras saw the surface',
                            'Scale is relative; calibrate with a measured length',
                            'No walls, collision or object segmentation are inferred']})
        return status
    except Exception as error:
        stage('splat-failed', error=str(error))
        raise


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('job', type=Path, help='Output directory from processing/reconstruct.py')
    parser.add_argument('--trainer', help='Path to the brush-app executable')
    parser.add_argument('--steps', type=int, default=30000, help='Training steps (default 30000)')
    parser.add_argument('--max-splats', type=int, default=1500000, help='Upper limit on Gaussians (default 1.5 million)')
    args = parser.parse_args()
    try:
        train_splat(args.job.resolve(), find_trainer(args.trainer), args.steps, args.max_splats)
    except Exception as error:
        print(f'Splat training failed: {error}', file=sys.stderr)
        sys.exit(1)
