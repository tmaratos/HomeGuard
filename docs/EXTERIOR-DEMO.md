# Exterior demo scope

The Shrewsbury demo now provides a walkable authored exterior around the existing house model. This is visualization for property context and household safety review, not a verified site survey or intrusion-planning system.

## Source coverage

- Front yard, porch character, planting and shutters: listing photos 1-3.
- Surrounding street context: aerial photographs 27-28. No ground-level street image or surveyed road alignment is available.
- Backyard, deck, garage and grade relationship: photographs 29-31, with deck references 8 and 26.

The source images show exterior features, but do not establish their precise location, dimensions, parcel boundaries, elevations or current condition. The existing interior model and camera estimates remain approximate. Front-window appearance placements are explicitly inferred and do not establish actual openings. Neighbor buildings and real-world approach routes are not reconstructed.

## Authored geometry and navigation

The scene includes graded terrain, a street strip, driveway, front steps and walkways, a porch gable, shutters and window appearance, tree silhouettes, shrubs, fence context and gutters. The street and landscaping are authored approximations. The site extent is an arbitrary demo boundary, not a legal parcel line.

A main-level porch and deck remain above the lower yard. Four authored front steps connect the porch to the front grade; a ramped driveway connects the garage grade to the street context. Existing garage and rear basement walls have been segmented around their modeled doors, with door collision still active. The rear deck is not given an unsupported invented staircase.

Street context is excluded from ground-level photo projection. The status explicitly says aerial imagery only. Fifteen source views can project onto other demo areas. Rendering remains an experimental photo/geometry approximation with warping and seams; the added exterior does not solve calibration.

SHR3- identifiers separate revised geometry from older saved records; previous records remain stored.

## Verification

38 JavaScript tests pass, including terrain grades, front-step elevation, continuous street-to-yard movement, basement levels and generated room arrivals. Browser checks verified street-to-yard walking, front-step ascent, opening the modeled front door and continuing inside, backyard/deck/garage context, the aerial-only street label, 15 mapped source views and no browser console errors.

The software does not calculate attacker paths, forced-entry methods, weapon positions or protective performance from this context.
