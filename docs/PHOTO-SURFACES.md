# Actual photograph-to-surface mapping preview

URL: `?render=photos`. This opt-in preview starts in the kitchen. The normal view enables only the corrected fixture-specific photo mappings. Broader architectural mapping and canopy replacement remain opt-in.

Individual source-image quadrilaterals are manually selected in normalized pixel coordinates. An eight-parameter projective transform rectifies each quadrilateral into a face texture, using bilinear resampling of the actual listing pixels. Object fronts use the full rectified patch over their own local face UVs. Architectural floor/deck/roof/brick/siding/grass patches use repeated world-scale UVs. They are appearance references, not recovered exact positions or dimensions.

Mapped items include refrigerator and oven fronts, cabinet and drawer fronts, closet and room doors, the hood/flue, the peninsula counter and back, and selected architectural faces. Foliage uses color-masked source-photo cutouts on intersecting canopy cards. Each photographed moving front replaces only that mesh face's material, so opening it moves its photograph too. No room photograph is projected onto unrelated objects. Generic raised panels and duplicate hardware covered by a front photograph are suppressed only in the photographic appearance; the component remains selectable and operable.

Source numbers and manually selected corners are recorded in `src/photo-surfaces.js`; the inspector displays the source photo number. Original image binaries are not added to the public repository. Textures are prepared in the browser from the existing source CDN URLs. No AI-generated pixels or recovered unseen geometry are claimed.

Coverage is partial. The authored house geometry, adjacency and exterior placement still differ from the photographs. Photos do not cover every face; missing faces use the existing fallback. Repetition, foliage-card silhouettes, baked photographic lighting, low source resolution and some mismatch remain. The street has no ground-level source photo. This preview is not the completed lifelike house requested by the user.

Validation: 47 JavaScript tests pass, including projective corner correspondence and degenerate-input rejection. Browser review covered actual kitchen fronts, continuous movement, opening the photo-mapped refrigerator door, exterior turning and the opt-in preview entry point. No console errors were recorded. Photograph placement was adjusted after rejecting patches with unrelated shrubs and hood overlap. Test success does not validate complete visual fidelity.
