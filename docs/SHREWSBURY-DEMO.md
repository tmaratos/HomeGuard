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
| Full bathroom | 7, 9 |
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

38 JavaScript tests pass, including both staircase directions, level retention, room references, room arrivals and French-door detail attachment. Browser checks confirmed the default demo, original kitchen photos loading, basement descent/ascent, deck selection and French-door state changes. Real-house dimensions and room adjacency are not validated.

## Continuous 3D construction

The linked-photo slideshow has been removed. Walk the 3D home changes the same scene to solid MeshStandardMaterial surfaces with lighting and shadows, photo-derived floor/wall/tile/deck finish samples, and transparent glazing. Hologram view restores wire/scan rendering without resetting position, orientation or field of view. Walking, collision checks, door interactions and stair elevation remain active in both appearances.

The model now includes a main-level ceiling, closed window bays around the bedroom openings, solid east-side wall, raised door panels, spherical knobs and movable French-door framing. Visual finish assignments are appearance choices only and never establish measured construction materials. No structural or protective capacity is inferred.

Browser checks verified continuous W movement using a changing minimap coordinate, unchanged coordinates across appearance switching, textured basement stair descent and ascent, four loaded finish textures and no console errors. The layout, dimensions, room adjacency and hidden assembly details remain unverified.

The revised solid geometry uses SHR3- identifiers; previous demo records remain stored without being assigned to different components.

## Photo overlays and inferred pixel coverage

The current prototype uses one original source view for each of the 15 photographically referenced groups. Estimated reference cameras use the authored room arrival and yaw. These are not recovered poses. Each source camera records scene depth; the projection shader checks source-view visibility, blends at image borders and crossfades between room sources. Projection confidence falls away from a reference viewpoint to reduce stretched pixels. Neutral photo-derived finishes remain beneath every overlay, filling unsupported coverage continuously.

The on/off control compares this projection with the underlying inferred model. Environment reflections support metal/glass appearance. Shader rendering, all 15 loaded sources, continuous camera movement and the comparison control were checked in the browser without console errors. Initial and moving views still show alignment artifacts. This is not a fully lifelike or dimensionally validated reconstruction.
