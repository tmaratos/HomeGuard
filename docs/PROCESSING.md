# Reconstruction processing

The GitHub Pages application prepares images/video frames and exports a frame bundle. A separate **offline CPU job** now reconstructs sparse geometry with COLMAP. This is not a web server and does not upload the home to GitHub.

## Workflow

1. Add overlapping home photos/videos to the browser capture library.
2. Select **Prepare frames** for each capture. Blueprints remain reference evidence and are excluded from photogrammetry frames.
3. Select **Export reconstruction job** to download `homeguard-frames.zip`.
4. Set up the processor from this checkout:

```sh
python -m venv .venv
# Windows
.venv/Scripts/python -m pip install -r processing/requirements.txt
.venv/Scripts/python processing/reconstruct.py homeguard-frames.zip reconstruction-output/my-home
# macOS/Linux: use .venv/bin/python instead.
```

5. Import `reconstruction-output/my-home/homeguard.ply` into the app using **Import a 3D model**.
6. For a photorealistic walkthrough, train a Gaussian splat scene from the same job (next section) and import `homeguard-splat.ply` instead.
7. Adjust model rotation and scale against real measurements. Use Overview to orient yourself and Measure to pick points. In the point-cloud viewer, W/A/S/D move horizontally, Q/Z move vertically, and dragging changes the view.

## Photorealistic walkthrough (Gaussian splats)

The sparse point cloud only shows where features were matched. `processing/splat.py` trains a Gaussian splat scene from the same images and camera poses, which renders the rooms as they looked on camera.

1. Download `brush-app` for your system from the [Brush releases](https://github.com/ArthurBrussee/brush/releases) (v0.3.0 or later). Brush runs on NVIDIA, AMD and Intel GPUs and needs no CUDA toolkit.
2. Run it against a finished reconstruction job:

```sh
.venv/Scripts/python processing/splat.py reconstruction-output/my-home --trainer path/to/brush_app.exe
```

`--trainer` can be replaced by setting `HOMEGUARD_BRUSH` or putting `brush` on the PATH. `--steps` (default 30,000) and `--max-splats` (default 1.5 million) trade quality for time and size. Expect roughly 10-30 minutes on a laptop GPU.

3. Import `reconstruction-output/my-home/homeguard-splat.ply` with **Import a 3D model**. The viewer detects splat PLYs by their Gaussian fields and also accepts `.spz`, `.splat` and `.ksplat`. A splat PLY is compressed to SPZ in the browser before it is stored, typically about a tenth of the size, so it fits the backup limit.

`job.json` moves through preparing-splat-dataset, training-splats and splat-ready, or splat-failed with the error; the sparse results are kept either way. Existing `homeguard-splat.ply` files are never overwritten.

### Orientation and starting point

`reconstruct.py` now levels each model: the average image-down direction of the registered cameras is treated as gravity and rotated onto −Y, and the mean camera position becomes the origin. The sparse PLY, the saved `colmap-model/` and the splat all share this frame, so the viewer starts a splat walkthrough at the origin, at about the height the video was filmed from, looking along −Z. This is an estimate: it assumes the phone was held roughly upright. Rotation inputs remain available for correction, and scale remains relative until calibrated with a measured length.

### Capture guidance

Splat quality depends on the video. Walk slowly through each room, keep the camera roughly level, overlap each view with the last, and cover each room from several positions. Turning in place, fast pans, dim rooms, mirrors and large blank walls reduce quality. Surfaces the camera never saw cannot be reconstructed.

## Output and failure states

`job.json` tracks preparing, extracting-features, matching-features, estimating-poses, sparse-model-ready, or failed. It retains source image mappings and hashes. `homeguard.ply` is emitted only after at least three cameras and ten 3D points are recovered. Registered/input image counts and disconnected components are reported; partial registration remains partial.

Each run must use a new output directory. Image input is normalized and renamed rather than blindly extracting ZIP paths. The processor limits inputs to 500 images / 1 GB expanded image content. Source capture files and output folders are ignored by Git.

## Verified integration

The included deterministic synthetic fixture has nine translated camera views of textured surfaces at varying depths. The actual CPU pipeline recovered **9/9 cameras and 7,219 points** in the development run. Its binary PLY was parsed successfully by the same Three.js PLYLoader used by the viewer. Two Python tests check insufficient inputs and ZIP-path handling; JavaScript tests check frame-bundle provenance and project backup round trips.

Reproduce with a fresh output path:

```sh
.venv/Scripts/python processing/make_fixture.py reconstruction-output/fixture-input
.venv/Scripts/python processing/reconstruct.py reconstruction-output/fixture-input reconstruction-output/fixture-job
.venv/Scripts/python -m unittest discover -s processing -p 'test_*.py'
```

This fixture is **not a real-home accuracy test**. Arbitrary listing photographs may not have sufficient overlap or consistent camera parameters. Reflective surfaces, plain walls, motion blur, renovation differences and rotation-only video can prevent useful reconstruction.

## Remaining reconstruction work

The output is a sparse point cloud, not a watertight architectural mesh. Its up direction is estimated from camera orientation, not validated. It has no metric scale, room segmentation, opening semantics or collision geometry. Blueprint automatic interpretation/alignment is not implemented. Material and safety conclusions cannot be recovered from the point cloud. Browser-only automatic reconstruction and managed cloud processing are not implemented.

## Data durability

**Backup project** exports original captures, prepared frames, blueprint references, saved construction evidence and the last imported model. **Restore backup** validates the archive format and asks before replacing matching local records. The browser archive limit is 300 MB; data is not uploaded to an external account. Scale/orientation adjustments are currently session-only.
