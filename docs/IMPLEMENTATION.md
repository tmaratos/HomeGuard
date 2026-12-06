# Implementation and next work

## Product requirements

The visual reference is an immersive, detailed, cyan holographic interior. The primary experience is moving through the home in first person, not an alarm dashboard or property gallery. Home photographs and videos are source inputs, not videos of the user. A model may offer an overview as secondary navigation.

Users should inspect individual surfaces and review explainable, evidence-based home preparedness findings. The owner will supply additional demo photography later. Demo property data must be isolated from user production data.

## Current modules

- `src/scene.js`: Three.js rendering, procedural sample scene, interaction, collision bounds, GLB import.
- `src/store.js`: IndexedDB record store.
- `src/assessment.js`: pure assessment rules, independent of rendering.
- `src/main.js`: user interface, source capture library, record editor, export.

## Reconstruction pipeline to implement

1. Validate inputs and retain original capture provenance. Extract sampled video frames with blur/overlap checks.
2. Run photogrammetric pose estimation and reconstruction in an isolated worker (COLMAP or an equivalent suitable pipeline). A regular static browser deployment cannot run this GPU pipeline by itself.
3. Produce a mesh/point-cloud artifact, retain camera poses and confidence/coverage metadata. Establish scale with measured anchors; do not imply metric accuracy without them.
4. Segment rooms and openings for human correction, retain coordinate transforms and versioned surface identifiers.
5. Generate holographic render layers and collision geometry; load artifact into this viewer.
6. Link every observation and inference to source frames, user confirmation or supplied records. Do not infer hidden wall assemblies from exterior photographs.

The current development machine has FFmpeg but no COLMAP executable. No reconstruction provider, credentials or GPU worker is configured. This is the concrete outstanding infrastructure dependency; the UI never substitutes the sample model as reconstructed output.

## Next engineering milestones

- Persist named projects, model assets and normalized annotations; implement reliable restore/export/import including captures.
- Build and validate capture/reconstruction jobs with clear failed/partial states and a user-reviewed scale/coverage step.
- Add imported-model surface picking, collision generation and room/floor navigation.
- Add construction assembly evidence and documented improvement comparisons.
- Validate assessment criteria with qualified subject-matter reviewers before introducing safety conclusions.
- Add authenticated storage, authorization tests, job isolation and capture deletion if cloud processing is introduced.
- Add browser interaction tests and reconstruction fixtures with measured ground truth.

## Validation performed

Production Vite build and Node assessment-rule tests. Browser review of the rendered first-person scene, assessment navigation and saving construction notes. Further browser testing is needed for uploaded model edge cases and real captured datasets.
