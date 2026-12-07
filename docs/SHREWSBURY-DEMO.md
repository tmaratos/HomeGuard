# Shrewsbury listing demo

Default: 6409 Shrewsbury Dr, Knoxville, TN. This replaces the earlier generic furnished sample.

## Geometry status

This is manually authored geometry informed by the saved 31-photo listing gallery. It is not an automatic photogrammetric reconstruction. The sparse listing-photo reconstruction failed to recover a connected model. No verified plan, survey, absolute dimensions or interior camera poses are available.

Visible features are represented; room connections, layout proportions, partitions, ceiling heights, stair dimensions and the relationship of the finished basement to the garage are approximations. The garage interior is not shown in the gallery, so its blank volume is explicitly labeled exterior evidence only. Bedroom labels A/B/C identify photo groups; those are not verified official room names or positions.

## Source mapping

| Demo group | Gallery photos |
| --- | --- |
| Living / entry | 6, 10, 11 |
| Kitchen / dining, sink peninsula, range, hood and French doors | 4, 5, 12, 13 |
| Bedroom A | 14, 15 |
| Bedroom B | 16, 17 |
| Bedroom C | 19, 20 |
| Full bathroom / hex-tile fixture reference | 7 |
| Separate subway-tile bathroom reference; not separately placed | 9 |
| Vanity / washroom | 18 |
| Basement stair | 21, 22 |
| Finished basement | 22, 23, 24 |
| Utility alcove | 25 |
| Raised rear deck | 8, 26, 29, 30 |
| Garage exterior | 31 |

Photos 1-3 and 27-31 provide exterior context. The original source listing is linked in the app. The photo-reference panel loads original CDN images with attribution. No listing photograph binaries are committed to the public repository.

## Navigation and records

A room selector offers arrivals for each photo group. The main level is joined to the basement by a 13-step authored staircase with elevation and collision checks. Room arrival tests check generated walls and fixed obstructions. Rear French-door glazing and hardware follow the hinged leaf. A separate SHR3- object namespace preserves previous records without assigning them to new objects.

Load Zillow home demo restores the default scene without deleting a saved imported model. Explicitly importing a model selects custom mode; the last model can still be retained in project backups. The two previous levels at the same horizontal coordinates remain distinct during walking. The unverified plan is unsuitable for real-world wayfinding or safety decisions.

## Verification

47 JavaScript tests pass, including both staircase directions, level retention, room references, room arrivals and French-door detail attachment. Browser checks confirmed the default demo, original kitchen photos loading, basement descent/ascent, deck selection and French-door state changes. Real-house dimensions and room adjacency are not validated.

## Continuous 3D construction

The linked-photo slideshow has been removed. Walk the 3D home changes the same scene to solid MeshStandardMaterial surfaces with lighting and shadows, photo-derived floor/wall/tile/deck finish samples, and transparent glazing. Hologram view restores wire/scan rendering without resetting position, orientation or field of view. Walking, collision checks, door interactions and stair elevation remain active in both appearances.

The model now includes a main-level ceiling, closed window bays around the bedroom openings, solid east-side wall, raised door panels, spherical knobs and movable French-door framing. Visual finish assignments are appearance choices only and never establish measured construction materials. No structural or protective capacity is inferred.

Browser checks verified continuous W movement using a changing minimap coordinate, unchanged coordinates across appearance switching, textured basement stair descent and ascent, four loaded finish textures and no console errors. The layout, dimensions, room adjacency and hidden assembly details remain unverified.

The revised solid geometry uses SHR3- identifiers; previous demo records remain stored without being assigned to different components.

## Overlapping imagery fix

Full-room projection and its toggle were removed because uncalibrated photo cameras and approximate geometry produced phantom stairs, walls and cabinets. Continuous walking now uses a single modeled scene with five photo-derived surface finishes; source photographs remain separate references. This is a clean modeled view, not an accurate photorealistic reconstruction.

Browser checks covered living-area movement and turning, wide-screen stair views, full basement descent and ascent, backyard movement and turning, and hologram/solid switching with an unchanged minimap coordinate. Five surface textures loaded and no console errors were recorded. The layout, materials and dimensions remain unverified.

## Fixture correction

The full bathroom now follows photo 7's hex-tile shower, brass fittings, round mirror and wood-front vanity. The washbasin follows photo 18. Recessed bowls replace the flat slabs. Both wide wood fronts operate as drawers; original front-section records are retained. Mirror faces use static source-photo reflection pixels, not live reflections. Fixture dimensions, room boundaries and unseen details remain authored approximations.

Overlapping bedroom hall parts were retired from the two fixture volumes; their saved records remain retained. The middle kitchen base/upper cabinet bay and attached parts were retired where they duplicated the range and hood. The kitchen counter now has a physical sink cutout. Retired objects are omitted from the active inventory and assessment.
