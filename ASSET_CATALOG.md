# K4 Asset Reference Library

This file records the user-provided asset archives inspected on 2026-12-08. The original ZIP files are reference sources; their image files have **not** been copied into the game bundle by this catalog commit.

## 1. Gentle Forest 3.0a ($0 palettes)

Source archive: `19.07a - Gentle Forest 3.0a ($0 palettes).zip`

Visual direction: detailed, colorful top-down pixel-art forest. Includes ground/grass tiles, paths, water, cliffs, trees, rocks, plants, small environmental details, and example maps.

Available palette variants:
- `v01`: rabite forest (green / warm earthy colors)
- `v02`: jungle of illusion (muted / darker green-purple earth)
- `v03`: moonlight forest (blue / cyan night palette)

Useful source groups:
- `gentle sheets/`: 32x32 tiles, main forest tileset, 80x96 tree sprites, each in v01-v03.
- `48x48 resize/`: enlarged 48x48 forest and animation sheets, each in v01-v03.
- `gentle animations/`: waterfall and water-sparkle animation sheets, each in v01-v03.
- `tree wall/`: pre-arranged forest canopy borders and autotile guide.
- `map samples/`: sample forest maps, including animated examples.
- `usage guides/`: cliff, stair, and water placement examples.

Important implementation notes from the included guide:
- Waterfall sheet uses a 6-frame loop and a 3-part arrangement: top, repeating falling-water rows, and bottom splash.
- Water-sparkle sheet contains three 3-frame loops. Distribute sparkles around water edges; do not cover the whole water surface.
- Tree-wall pieces are pre-arranged from the main tiles and use the rabite palette by default.
- The 48x48 resize is not configured for RPG Maker MV autotiles; hand placement or a custom map workflow is needed.

Recommended K4 use: primary outdoor world tileset, forest borders, trees, water, waterfalls, cliffs, and environmental animation. Keep tile dimensions consistent when importing; do not mix 32px and 48px grids without a deliberate conversion.

## 2. PixelPlanet

Source archive: `PixelPlanet.zip`

Contents: 6 transparent PNG images, each 600x600.
Visual observation: a collection of isolated pixel-art celestial bodies, including several planet variants and one ringed planet. Colors include pale cyan/green, blue-green, orange, and red/pink.

Recommended K4 use: optional sky/space decoration, distant background objects, collectibles, or a future space-themed area. These are individual planet illustrations, not a ground tileset.

The archive contains no visible license/readme file; confirm usage terms before public redistribution.

## 3. MegaPackFree

Source archive: `MegaPackFree.zip`

Visual groups:
- `FreeEnvironment/FreePack.png`: environmental props such as plants, grass, trees, rocks, and small nature details.
- `UIBundleFree/`: several UI sprite atlases with medieval, horror, pastel, fantasy, and cozy visual styles.
- `FreeAnimalPack/`: animal sprite sheets for dog, bird, cat, pig, frog, plus small animal-related items.
- `CatMegaFree/`: cat character sprites, sleeping-cat variants, cat-room furniture, and cat UI elements.

Notable source dimensions:
- Environment atlas: 512x384.
- UI atlases: mostly 224-256px wide/high.
- Animal sheets: horizontal sprite strips with varying dimensions.
- Cat furniture atlas: 512x512.
- Cat character sheets include 32px-high strips and a 256x435 sprite sheet.

Recommended K4 use: secondary environmental props, ambient animals/NPCs, optional pets, furniture/interior props, and UI references. Choose one coherent UI atlas style rather than mixing all styles in the same interface.

The archive has no visible license/readme file; confirm usage terms before public redistribution.

## General asset integration rules for K4

1. Preserve original pixel edges. Use nearest-neighbor scaling; avoid bilinear smoothing.
2. Inspect sprite-sheet frame boundaries and transparent padding before coding animation.
3. Keep tileset grid sizes consistent within each map layer.
4. Separate world tiles, animated water, props, characters, furniture, and UI into their own asset groups.
5. Do not assume an archive's name means unrestricted commercial redistribution. Verify each pack's license/attribution terms before shipping its contents publicly.
6. Treat the Gentle Forest v01-v03 palettes as alternative looks for the same forest family, not as unrelated art styles.

## Current integration status

Reference catalog only. No game source code or existing assets were replaced, and no binary files from these archives were added to the repository in this commit.
