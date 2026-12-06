# HomeGuard

HomeGuard is being built as a first-person home assessment workspace: upload home photos/video, reconstruct a spatial model, walk through it on a device, inspect surfaces, and review explainable findings.

## GitHub Pages hosting

The web application is intended to run on GitHub Pages, with no self-hosted web server. `.github/workflows/pages.yml` tests, builds and deploys on each push to `main`.

Enable **Settings → Pages → Source → GitHub Actions** in the repository once. The expected project URL is `https://tmaratos.github.io/HomeGuard/`; it is live only after a successful Pages deployment. Vite uses relative asset paths so the repository subdirectory works correctly.

The capture library and notes stay in the visitor's browser; GitHub Pages does not receive those files. Server-side reconstruction is not supplied by Pages and remains an outstanding feature.

## Run locally for development

Requires Node 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open the Local URL printed by Vite. `npm run build` creates a static production bundle in `dist`. `npm test` runs assessment tests.

## Implemented

- Real-time Three.js holographic sample interior with architectural trim, stairs, furniture, cabinet details, triangulated surfaces and scan points.
- Eye-level keyboard/touch navigation, drag-to-look, wall collision detection, hover labels, surface selection and overview mode.
- Local photo/video library persisted in IndexedDB, including media preview and removal.
- Persistent material, source-note and door hardware records.
- Explainable rules for missing construction information, undocumented entry hardware and user-reported blocked exits.
- Project-record JSON export (source media is not included in the export).
- Session-only self-contained GLB import with holographic rendering. Imported mesh annotations and collision detection are not yet implemented.
- Responsive interface and a separately identified demo-property reference.

## Not implemented yet

This is a working application foundation, **not the completed product**. Automatic image/video reconstruction, measured floor plans, multi-floor navigation, accounts, server storage, tested assembly comparisons and a validated assessment engine remain to be built. No media upload is sent to a server. Capture cards do not pretend that reconstruction has occurred.

The sample interior is fictional. It is not a reconstructed or measured model of 6409 Shrewsbury Dr. No security assessment of that address is performed. The demo property is only a source reference supplied by the owner. The listing photos are not bundled in this public repository.

## Controls

- W/A/S/D or arrow keys: move after focusing the scene.
- Drag the scene: look around.
- Click a wall, door or window: inspect its records.
- Walk / Inspect: eye-level views; Overview: architectural overview.
- Reset view: return to the sample starting position.
- On smaller screens, use the on-screen direction buttons.

## Data handling

Captures and notes remain in this browser’s IndexedDB. Clearing site data removes them. No login, cloud backup, analytics or external AI service is configured. Imported GLB meshes are held in memory for the current session only. Export includes construction records and capture metadata, not photos/video or model geometry.

The Google Fonts stylesheet currently loads interface fonts from Google. It can be replaced with locally packaged fonts for fully offline use.

## Assessment boundaries

Current rules operate on explicit records and user reports. Unknown materials remain unknown. No wall receives a ballistic rating based on appearance, material name, or inferred thickness. Missing documentation is an information gap, not proof that a feature is unsafe. No exhaustive emergency coverage or guaranteed security is claimed.

## Source reference

[Owner-selected demo listing](https://www.zillow.com/homedetails/6409-Shrewsbury-Dr-Knoxville-TN-37921/41648901_zpid/). Keep property-specific assets separate from the core application and add additional user-provided photos through the capture library.

## Interactive walkthrough update

The sample now has hinged doors and sliding windows. Select an opening and use its Open/Close button, or press E while the scene is focused. Closed and moving doors participate in collision checks; the front door opens onto a small bounded porch. Opening state is a session-only simulation, not a live security status.

The stair flight now uses tread elevations and an upper landing. Ascending/descending changes eye height; sideways jumps onto higher stairs and walking off the landing are blocked. This is one sample stair flight, not a complete reconstructed second floor. Major furniture also blocks movement.

Surface inspection includes findings for that surface, including open-state review. Geometry IDs were revised, so updated sample notes use a new local namespace; prior notes are retained in the earlier namespace rather than attached to the wrong surface.

Six automated tests cover assessment rules, stair ascent/descent, side-entry/drop prevention, and height-aware obstacle collision. Imported GLB collision remains a separate outstanding feature.

## Evidence engine, ingestion and geometry

- Materials & evidence opens a seed material catalog with primary-source links, layer thickness records, construction year/region context and framing dimensions (wall thickness, joist width/depth/spacing/span). Records can be associated with the selected sample surface.
- Historical year/decade coverage is a research index from 1000–2027, not a completed prevalence database. No unsupported year-by-year popularity or thickness defaults are supplied; 2027 is marked future rather than observed.
- Blueprint PDFs/images can be stored locally as references. Automatic drawing interpretation, scale calibration and alignment to a reconstructed model are not implemented.
- Prepare frames decodes an image or samples up to 24 video frames at up to 1024 px, stores JPEG frame blobs and brightness checks locally. Brightness is not a complete reconstruction-quality assessment. Camera calibration, pose estimation, meshing and reconstruction remain outstanding.
- Measure mode supports three surface picks for distances, an angle and triangle area. Coordinates are in model units, with unverified real-world scale.
- Assembly totals require supplied thickness measurements and evidence. No ballistic resistance, shot-path optimization, penetration predictions, structural capacity or instructions for intrusion are generated.
- Twelve automated tests cover rules, material-evidence boundaries, geometry and navigation. Media codecs and device storage need browser testing on target devices.
