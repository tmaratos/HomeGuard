# Modeled opening and storage interactions

Mechanisms are attached independently of the construction-evidence category. Closet furniture panels and drawer records now operate, alongside existing doors and windows. Newly modeled cabinet leaves, vanity doors, refrigerator and oven doors and the shower glass panel open and close. Sliding closet tracks, hinged cabinet doors, drawer translation, bottom-hinged oven motion and lower window sashes use separate transforms.

Select a component or its hardware and press E with the scene focused, or use the inspector buttons. In captured mouse look, E operates the aimed component. Cabinet bodies with multiple leaves offer separate Open/Close controls. Handles and drawer trays follow their assemblies; fixed frames stay in place. Opening preview state is session-only. It does not establish real lock or appliance operating status.

Cabinet bodies use hollow shell geometry. Front facade window apertures are cut into the existing wall mesh. Closet panels use moving collision bounds instead of leaving an invisible closed-position obstacle. Existing object IDs and supplied construction records remain attached to their original components; added records are appended after the original model is built.

41 JavaScript tests pass. New tests exercise every modeled opening/storage leaf, stable original IDs, hardware motion and exact closed-pose recovery, compartment and window-aperture ray checks, removal of fixed closet barriers and outward cabinet swing. Browser checks verified the reported SHR3-O-119 closet control, upper cabinet opening, drawer handle button/E open/close, bedroom sash open/close and refrigerator handle actions in both rendering appearances; no console errors were recorded.

The demo remains authored approximate geometry. Actual hinge direction, opening type, dimensions and unseen cabinet/closet contents are unverified. Static building elements remain inspectable; they are not movable. Imported unsegmented meshes do not automatically acquire inferred mechanisms. The separate rejected rendering draft was not included in this change.
