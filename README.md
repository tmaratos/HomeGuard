# HomeGuard

HomeGuard is a home spatial-assessment application in active development. The main experience is a first-person cyan holographic interior, with source captures, opening interactions, construction evidence and spatial measurements.

## Hosting

The web application runs on GitHub Pages at the project path `/HomeGuard/`. It does not require a self-hosted web server. The Actions workflow builds and verifies the published assets. Repository **Settings → Pages → Source** must be **GitHub Actions**; branch publication of unbuilt source HTML can cause a blank screen.

Development: `npm ci`, `npm run dev`. Production bundle: `npm run build`. JavaScript checks: `npm test`.

## Implemented

- First-person photo-informed Shrewsbury demo with an unfurnished living area, kitchen peninsula, French doors, bedroom groups, bathrooms, basement stairs, finished basement, deck and exterior garage volume. Room connections and dimensions are approximate.
- Walking and collision checks in the sample, ascending/descending stair elevation, hinged doors and sliding windows. Click an opening and use Open/Close, or press E while the scene is focused.
- Surface records with user-reported hardware, frame and exit conditions; findings explain their basis and unknowns.
- Image/video storage and actual video-frame extraction (up to 120 frames by default), brightness and edge-information heuristics. These heuristics do not establish reconstruction success.
- Reconstruction frame ZIP export retaining source capture names and video timestamps. Blueprints are excluded from photogrammetry images.
- An offline CPU COLMAP processing job that estimates camera poses and reconstructs a sparse PLY point cloud. See [processing instructions](docs/PROCESSING.md).
- An offline GPU Gaussian splat training job (Brush) that turns the same capture into a photorealistic scene, and splat scene import (PLY, SPZ, SPLAT, KSPLAT) for first-person walking. Splat PLYs are compressed to SPZ in the browser before storage.
- GLB/PLY import, point-cloud hologram rendering, manual scale/orientation adjustment, retained model storage and three-point distance/angle/area measurements.
- Blueprint PDF/image reference storage. Layer thickness records and joist width/depth/spacing/span fields tied to a drawing or measurement source.
- Sourced material descriptions and dated construction-product milestones. Historical context does not silently assign materials or dimensions to a home.
- Full ZIP backup/restore of sources, frames, blueprint references, construction records and the last imported model, with a 300 MB browser archive limit.

## What is not complete

The web app does not automatically turn uploaded photos into a complete architectural mesh. The current reconstruction path requires separate offline processing jobs and manual import. The sparse output is a point cloud; the splat output looks photorealistic where the camera saw surfaces, but neither has room segmentation, verified scale, opening identification or a collision mesh. Up direction is estimated from camera orientation. Imported point clouds support free navigation; they do not inherit the sample home's physics.

Blueprint files are stored as evidence; automatic plan interpretation and model alignment remain unfinished. Scale/orientation adjustments are session-only. The demo has a main level and basement joined by authored stairs; their dimensions and relative room layout are unverified.

The material catalog is not a complete national/regional prevalence database covering every year through 2027. Dated milestones are linked to their sources and do not imply a regional market share. No observed 2027 data is claimed. Renovations and as-built differences must be documented separately.

No projectile penetration, ricochet, shot-path optimization or intrusion instructions are calculated. A material name, thickness or appearance does not establish ballistic resistance. Protective-performance assessment requires applicable whole-assembly test evidence and installation review.

## Verified, and limits of verification

50 JavaScript tests and nine Python tests pass. The actual photogrammetry pipeline recovered nine cameras and 7,218 points from nine synthetic views, leveled with the mean camera at the origin; its binary PLY parsed in the viewer loader. Splat training is tested against a simulated trainer; a 208,000-Gaussian synthetic room imported, compressed from 14.1 MB to 1.5 MB SPZ, rendered, walked, and restored after reload in the browser. A real Brush training run on captured video has not been verified yet. This validates the integration path, not real-home dimensional accuracy. Browser checks verified the new physical-evidence panel, 31-image import, frame preparation and backup export. See [verification record](docs/verification.json).

## Controls

W/A/S/D or arrow keys move relative to the camera. Start mouse look captures the mouse for game-style navigation; Esc releases it. Dragging also looks around when capture is unavailable. Controls saves horizontal/vertical inversion and sensitivity on this device. Clicking selects surfaces, E toggles a selected opening, and Measure takes three surface picks. Clear measurements, Esc in Measure, leaving Measure or Reset view removes the measurement markers. Scroll up/down to zoom in/out; the + / - panel also works on touch screens. On smaller screens use the movement buttons. Imported geometry also supports Q/Z vertical navigation.

## Data and demo separation

Capture files, construction notes and imported geometry remain in browser IndexedDB. Clearing site data removes them; use Backup project to retain a copy. The optional offline processor reads local images and writes local results. No home image is uploaded to GitHub or an external AI service by these features.

The default demo is an authored, photo-informed approximation of [6409 Shrewsbury Dr, Knoxville, TN](https://www.zillow.com/homedetails/6409-Shrewsbury-Dr-Knoxville-TN-37921/41648901_zpid/). The sparse reconstruction attempt did not recover connected geometry. Visible features are modeled manually and linked to gallery photos; floor-plan connections, positions and scale are not verified. The garage interior is not documented. The previous fictional furnished scene has been replaced. See [demo scope and source mapping](docs/SHREWSBURY-DEMO.md).

Listing photographs are referenced through the original public image URLs with attribution, not bundled in the repository. Those remote images may depend on the source CDN. Source captures remain local. Fonts load from Google Fonts.

## Physical evidence controls

The Physical measurements & tests panel records measurement uncertainty, calculates documented layer mass per area and checks protective test-report applicability. See [scope and validation](docs/PHYSICAL-EVIDENCE.md). This is not a firing or penetration simulator.

## Object-level inspection

All modeled demo components, including floors, cabinetry, drawer fronts and door knobs, have editable object records. Use Browse all objects to find small parts. Recorded dimensions in millimetres require a measurement or drawing source; rendered model bounds and rotation remain separate. Door knobs link to their parent door. Imported GLB meshes receive file-specific records; unsegmented PLY clouds have one cloud record, not inferred individual objects. See [object inspection verification](docs/OBJECT-INSPECTION.md).

## Continuous 3D home view

Walk the 3D home switches the existing 3D scene to solid, lit surfaces with photo-derived finish textures. It uses continuous W/A/S/D movement, mouse look or drag, stairs and opening interactions. Hologram view switches appearance at the same camera position and orientation; it does not change to a slideshow or require viewpoint clicks.

The authored mesh now includes a main-level ceiling, closed side-wall window bays, paneled doors, spherical knobs, transparent French-door glazing, floor surfaces and basement geometry. The listed house remains a photo-informed approximation: hidden construction, real dimensions and room adjacency are unverified. Photo references opens the original gallery images separately.

Five small finish samples are drawn from original listing images at runtime using the source CDN's CORS permission. These visual samples and neutral appearance fallbacks never populate measured material or protective-performance fields. The 3D scene is not a photogrammetrically validated reconstruction.

## Single-scene rendering

Full-room photo projection has been removed. Estimated photo cameras did not match the authored geometry, producing duplicate stairs, cabinets and walls while moving. Solid mode now renders only the modeled surfaces with small photo-derived finish textures and environment reflections. Original room photographs remain available through Photo references.

This fixes the overlapping imagery; it does not calibrate the mesh or recover unseen details. Accurate lifelike free-view reconstruction still requires suitable overlapping captures and calibrated geometry.

## Walkable exterior context

The demo now includes authored front-yard and backyard terrain, a sloped garage driveway, porch steps, walkways, trees/shrubs, fence context and an unmarked street surface. Choose Front yard, Backyard, Driveway or Street context in the room selector, or walk outside through the modeled doors. Ground elevation, door collision and continuous walking remain active.

Exterior appearances reference listing photos 1-3 and 28-31. Street ground-level details, parcel boundaries, neighbor geometry, dimensions and grades are not verified. The street has aerial reference only; its ground-level appearance is inferred. No intrusion paths, forced-entry procedures or tactical planning algorithms are implemented. See [exterior scope](docs/EXTERIOR-DEMO.md).

## Opening and storage interactions

All modeled demo doors, closet panels, cabinet doors, drawers, windows, refrigerator/oven doors and the shower panel have opening mechanisms. Select a component or its handle, then use E or the inspector's Open/Close button. Cabinet bodies with two doors offer separate buttons. Hardware follows its moving component; drawers include a tray and cabinets have hollow shells. Original object IDs are retained. See [interaction scope and verification](docs/INTERACTIONS.md).

## Photographed surface preview

Open [the photo-mapped preview](https://tmaratos.github.io/HomeGuard/?render=photos) to compare real source pixels attached to individual 3D parts. The regular view uses the corrected fixture-specific mappings; broader photo mapping remains opt-in. Manually selected source quadrilaterals are perspective-rectified pixel by pixel, then used as face textures on moving appliance/cabinet/door fronts and architectural surfaces. There is no full-room photo blended over other objects.

This is partial visual coverage on approximate authored geometry, not a completed photorealistic house reconstruction. Unseen faces retain fallback materials; repeated ground and finish patches and photographic foliage cards remain visible approximations. See [mapping scope](docs/PHOTO-SURFACES.md).

## Corrected basins and range bay

The bathroom and washbasin are rebuilt around listing photos 7 and 18: recessed ceramic bowls, brass taps, wood drawers, circular mirror rims and the hex-tile shower. The kitchen sink has an actual counter opening. Duplicate cabinetry in the range/hood bay has been retired; the range has circular cooking zones, a separate photographed control panel and an operable dark oven door. See [fixture correction verification](docs/FIXTURE-CORRECTION.md).
