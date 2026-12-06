# Object inspection

The current Shrewsbury demo registers its modeled physical components. Render-only grid, edge and scan-point overlays do not create duplicate objects. Existing S- identifiers for walls and openings remain unchanged; newly exposed components use O- identifiers.

The inventory supports searching name, kind and identifier. Selecting a result opens its record and scrolls the inspector into view. Tiny door knobs follow their parent door and link to its assembly record. Drawer fronts and drawer handles have separate records. The default model is authored from listing-photo references, with approximate room connections and dimensions.

Each object retains material/assembly, notes, measured width/height/depth/thickness in millimetres and the measurement or drawing source. Unknown dimensions remain blank. Positive finite measurements require a source. Rendered world-aligned bounds and Euler rotation are labeled separately from measured physical dimensions. Bounds include child geometry and are not wall or material thickness.

Physical measurements and test evidence remain scoped to the selected object's identifier. No material properties or impact outcomes are inferred from an image, year, object label or model dimensions.

GLB imports register one record per mesh, using a SHA-256-derived model namespace and traversal index. Reopening the same file restores its saved records. PLY imports remain one unsegmented point-cloud record: this does not segment a cloud into floors, drawers or hardware. Imported meshes still have no verified collision mesh.

## Verification

37 JavaScript tests pass. Added tests cover object classification, distinct identifiers, preservation of wall/opening IDs and measurement-source validation. Browser checks verified direct floor selection, floor/drawer/knob inventory selection, knob-to-door navigation, rejection of unsourced dimensions, save/reload persistence and a named synthetic GLB mesh record across reload. Temporary measurement and material fixtures were reset after checking. No browser console errors were recorded in these checks.

This change adds object records and geometry inspection. It does not implement projectile firing, penetration, ricochet or firing-angle outcome prediction.

The Shrewsbury model uses a separate SHR3- namespace so records from the previous fictional sample cannot attach to different geometry.
