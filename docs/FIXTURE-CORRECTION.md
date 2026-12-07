# Fixture and kitchen correction

The previous model had white hinged fronts instead of the visible wood vanity fronts, flat blocks instead of basin bowls, missing brass taps, overlapping hallway walls and duplicate cabinetry inside the range. These are corrected in both the usual 3D appearance and the broader photo preview.

Photo 7 supplies the modeled bathroom's wood appearance, hex tiles, wall and mirror reflection. Photo 18 supplies the washbasin's wood and mirror appearance. Photo 9 has different tiling/orientation and is retained as a separate unplaced reference rather than silently combined with photo 7. The mirrors use static source reflection pixels inside 3D brass rims; they are not live planar reflections. The washbasin photograph is cropped, so unseen dimensions/details are still approximate.

The basins have recessed ring-mesh bowls with interior shading and drains. Brass faucet stems, curved spouts, two turning levers, mirror rims, towel rings and the bathroom's three-light bar are modeled individually. The original two front sections now travel together as one drawer with a tray. The washroom fixture faces the room, and both room arrivals face the fixtures with clear sightlines.

Adjacent hall components overlapping these volumes were retired. They retain records, but are hidden from the active inventory, assessment, picking and collision. Duplicate kitchen base/upper cabinets, drawers and hardware at the range bay are likewise retired recursively. The range has a photographed control panel, circular cooking zones, wire racks and a dark inner door. Its remaining dimensions are approximate. The kitchen sink bowl sits over an actual cutout rather than over a solid counter slab.

47 JavaScript tests pass, including bowl recession, the sink aperture, clear room arrivals and mirror sightlines, removal of duplicate storage and its colliders, and coupled drawer movement. Material checks prevent brass basin hardware from being classified as white ceramic. Browser checks visually compared both rooms with the saved references, opened the bathroom drawer, turned a tap lever, inspected the open oven without cabinetry behind it, and switched hologram appearance without console errors.

Direct views: `?render=photos&room=bath` and `?render=photos&room=washroom`. The broader house is still an authored approximation, not a completed photorealistic reconstruction or a measured floor plan. Tap lever motion does not simulate plumbing.
