# Physical measurements and protective-assembly evidence

The **Physical measurements & tests** panel implements measurement arithmetic and documentation applicability. It is not a firing, penetration or ricochet simulator.

## Implemented quantities

- A known measured length calibrates model units to metres, carrying the supplied reference uncertainty. Reconstruction distortion is explicitly excluded rather than assigned an invented confidence.
- For documented layers, mass per unit area is the sum of density × thickness in SI units. Bounds use endpoint products of supplied thickness/density ranges, summed over layers. They are conservative arithmetic bounds, **not statistical confidence intervals**.
- Unknown thickness, density, uncertainty or source prevents the mass calculation. No default density is assigned from a year, photo or generic material name.
- Mass, thickness and geometry never produce a protective-performance rating.

## Test evidence

Records retain report reference, laboratory, date, standard, edition, reported designation, tested assembly identity, scope and mounting description. Applicability checks also require the installed assembly identity and recorded installation/condition review. Even a complete checklist remains subject to independent verification; the application does not certify products or laboratories.

The record-comparison function rejects treating unlike standards, editions or scopes as the same framework and never ranks them as equivalent protection.

Sources:

- [UL testing and certification](https://www.ul.com/services/testing-and-certification-bullet-resistant-materials)
- [NIJ 0108.01 protective materials standard](https://www.ojp.gov/sites/ojp/files/media/document/99859ncjrs.pdf)
- [Federal bullet-resistant component specification](https://www.wbdg.org/FFC/DOD/UFGS/UFGS%2008%2034%2002.pdf)
- [NIST measurement uncertainty guidance](https://www.nist.gov/publications/concepts-principles-and-methods-assessment-measurement-uncertainty)

## Verification

Unit tests cover units, uncertainty propagation, missing evidence, assembly mismatches and incompatible test frameworks. Browser checks confirmed a reference scale of 2 m/unit with bounds 1.95–2.05 for a 4 ± 0.1 m reference over 2 model units. Synthetic layer values yielded 10 kg/m² with bounds 8.1–12.1. Those fixtures were removed from the browser after testing.

## Demo photo ingestion

All 31 listing images were downloaded from the open Zillow gallery, decoded and checked for uniqueness. SHA-256 verification confirmed the preserved workspace copies before removing the exact temporary download files. The ignored `demo-source/shrewsbury` folder contains sources, provenance, a contact sheet and a HomeGuard project ZIP. They are not committed to the public repository.

HomeGuard's browser capture library accepted all 31 images, and an interior image successfully produced a prepared JPEG frame after fixing a stale quality-variable reference. A regression test covers that processing path.

The current sparse reconstruction attempt on the retrieved listing previews failed to establish connected geometry. No actual-home model is claimed. Larger gallery images are available but have not yet been processed and validated as a reconstruction.
