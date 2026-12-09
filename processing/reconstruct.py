"""Offline CPU photogrammetry job. No HTTP server or external upload."""
import argparse
import hashlib
import json
from pathlib import Path
import sys
import zipfile


def prepare_images(source, destination):
    from PIL import Image, ImageOps
    destination.mkdir()
    records = []
    provenance = {}
    archive = zipfile.ZipFile(source) if source.is_file() else None
    try:
        if archive:
            if 'manifest.json' in archive.namelist():
                if archive.getinfo('manifest.json').file_size > 1024 * 1024:
                    raise ValueError('Capture manifest exceeds 1 MB.')
                manifest = json.loads(archive.read('manifest.json'))
                if manifest.get('schemaVersion') != 1:
                    raise ValueError('Unsupported capture manifest.')
                provenance = {row['path']: row for row in manifest.get('frames', [])}
            entries = [i for i in archive.infolist() if i.filename.startswith('images/') and i.filename.lower().endswith(('.jpg', '.jpeg', '.png'))]
            if sum(i.file_size for i in entries) > 1024**3 or len(entries) > 500:
                raise ValueError('Bundle exceeds 500 images or 1 GB expanded size.')
            inputs = [(i.filename, lambda i=i: archive.open(i)) for i in entries]
        else:
            inputs = [(p.name, lambda p=p: p.open('rb')) for p in sorted(source.iterdir()) if p.suffix.lower() in {'.jpg', '.jpeg', '.png', '.webp'}]
            if len(inputs) > 500:
                raise ValueError('Limit each job to 500 images.')
        if len(inputs) < 3:
            raise ValueError('At least three overlapping images are required; more may be needed for registration.')
        for index, (name, opener) in enumerate(inputs):
            with opener() as stream, Image.open(stream) as original:
                image = ImageOps.exif_transpose(original).convert('RGB')
                image.thumbnail((2048, 2048))
                filename = f'{index:05d}.jpg'
                image.save(destination / filename, quality=95)
            records.append({'image': filename, 'source': name, 'capture': provenance.get(name, {}).get('source', name), 'timeSeconds': provenance.get(name, {}).get('time'), 'sha256': hashlib.sha256((destination / filename).read_bytes()).hexdigest()})
        return records
    finally:
        if archive:
            archive.close()


def gravity_alignment(down_vectors, camera_centers):
    """Estimate a level, centered frame from registered cameras.

    Each down vector is a camera's image-down (+Y) axis in world coordinates.
    People hold phones roughly upright while walking a home, so the average
    of those vectors approximates gravity. Returns (rotation, translation) so
    that rotation @ point + translation puts world up on +Y (the viewer's up)
    and the mean camera position at the origin, which is about eye height.
    """
    import numpy as np
    down = np.asarray(down_vectors, dtype=float).sum(axis=0)
    if not np.isfinite(down).all() or np.linalg.norm(down) < 1e-9:
        raise ValueError('Camera orientations do not indicate a consistent up direction.')
    up = -down / np.linalg.norm(down)
    target = np.array([0.0, 1.0, 0.0])
    axis = np.cross(up, target)
    sine, cosine = np.linalg.norm(axis), float(np.dot(up, target))
    if sine < 1e-9:
        rotation = np.eye(3) if cosine > 0 else np.diag([1.0, -1.0, -1.0])
    else:
        k = axis / sine
        cross = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
        rotation = np.eye(3) + sine * cross + (1 - cosine) * cross @ cross
    center = np.asarray(camera_centers, dtype=float).mean(axis=0)
    return rotation, -rotation @ center


def reconstruct(source, output):
    import pycolmap
    if output.exists():
        raise ValueError('Choose a new output directory; existing job results are never overwritten.')
    output.mkdir(parents=True)
    status_path = output / 'job.json'
    status = {'schemaVersion': 1, 'stage': 'preparing', 'scale': 'unverified', 'gravityAlignment': 'unverified'}
    def stage(value, **details):
        status.update(stage=value, **details)
        status_path.write_text(json.dumps(status, indent=2), encoding='utf-8')
        print(value, flush=True)
    try:
        records = prepare_images(source, output / 'images')
        status['sources'] = records
        database = output / 'database.db'
        stage('extracting-features')
        extraction = pycolmap.FeatureExtractionOptions()
        extraction.num_threads = 4
        pycolmap.extract_features(database, output / 'images', extraction_options=extraction, device=pycolmap.Device.cpu)
        stage('matching-features')
        matching = pycolmap.FeatureMatchingOptions()
        matching.num_threads = 4
        pycolmap.match_exhaustive(database, matching_options=matching, device=pycolmap.Device.cpu)
        stage('estimating-poses')
        models = pycolmap.incremental_mapping(database, output / 'images', output / 'sparse')
        if not models:
            raise ValueError('No connected 3D reconstruction. Capture overlapping, textured views with camera translation; rotation-only panoramas and unrelated listing photos may not reconstruct.')
        best = max(models.values(), key=lambda r: r.num_reg_images())
        if best.num_reg_images() < 3 or best.num_points3D() < 10:
            raise ValueError('Too few registered cameras or 3D points for a useful model.')
        poses = [best.images[image_id] for image_id in best.reg_image_ids()]
        rotation, translation = gravity_alignment(
            [image.cam_from_world().rotation.matrix()[1] for image in poses],
            [image.projection_center() for image in poses])
        best.transform(pycolmap.Sim3d(1.0, pycolmap.Rotation3d(rotation), translation))
        status.update(gravityAlignment='estimated-from-camera-orientation', origin='mean-camera-position')
        (output / 'colmap-model').mkdir()
        best.write(output / 'colmap-model')
        status['colmapModel'] = 'colmap-model'
        best.export_PLY(output / 'homeguard.ply')
        (output / 'sparse-text').mkdir(exist_ok=True)
        best.write_text(output / 'sparse-text')
        stage('sparse-model-ready', registeredImages=best.num_reg_images(), inputImages=len(records), points=best.num_points3D(), disconnectedModels=len(models), artifact='homeguard.ply', coverage='partial' if best.num_reg_images() < len(records) or len(models)>1 else 'all-input-cameras-registered', limitations=['Sparse point cloud; no watertight walls or collision mesh', 'Real-world scale requires calibration; up direction is estimated from camera orientation', 'Registration does not establish complete room coverage', 'No hidden-material or protective-performance inference'])
        return status
    except Exception as error:
        stage('failed', error=str(error))
        raise


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='Prepared frame ZIP or folder of overlapping images')
    parser.add_argument('output', type=Path, help='New output directory')
    args = parser.parse_args()
    try:
        reconstruct(args.source.resolve(), args.output.resolve())
    except Exception as error:
        print(f'Reconstruction failed: {error}', file=sys.stderr)
        sys.exit(1)
