# CCUS Edu — Homepage Animation Asset Pack

Theme: Modern Science Playground
Scope: Homepage Carbon Journey animation only
Mascot: intentionally excluded

## Palette direction
- Deep Ocean Blue: #073B65
- Technology Blue: #1685C5
- Carbon Green: #25A66A
- Energy Lime: #B8E64A
- White: #FFFFFF

## Folder guide
- 01_factory: factory/emission scene
- 02_capture: carbon capture machinery
- 03_transport: CO2 transport ship
- 04_storage: onshore facility and underground injection scene
- 05_environment: waves, hills, clouds, greenery
- 06_emissions: smoke/emission cloud elements
- 00_asset_sheet_reference.png: full generated source sheet

## Integration notes
- All individual assets are PNG with RGBA transparency.
- Use `object-fit: contain` for scene illustrations.
- Use CSS/JS for scroll positioning, camera movement, particle flow, pipeline reveal,
  water motion, and transitions; these static PNGs are visual layers, not finished animation.
- The CO2 movement/particle stream still needs to be animated in code (SVG/canvas/CSS).
- Review crops in the browser before final integration; some scene assets intentionally
  include connected scenery so they remain visually cohesive.

Generated as a starter visual pack for the homepage only.
