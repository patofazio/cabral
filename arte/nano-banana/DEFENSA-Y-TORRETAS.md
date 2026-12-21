# CABRAL · Defensa de las escalinatas y torretas

Hojas para reemplazar los puestos y las torretas de las Betas 2 y 3. Cada figura tiene el punto de vista que pide la escena: los aliados nos miran, los asaltantes nos dan la espalda y la torreta gira de verdad.

## Torreta en seis ángulos · torreta.png

```text
Game sprite sheet, exact grid of 3 columns by 2 rows, six equal cells, on a perfectly uniform flat pure magenta #FF00FF background. No grid lines, no floor, no shadows, no text, no white outline.
SUBJECT: the SAME modern armored vehicle gun turret, turntable rotation around its vertical axis, one angle per cell. Low angular gunmetal turret with weathered copper armor plates, one glowing red targeting optic beside the gun, round commander hatch on top, thick circular turret ring at the bottom, ONE long thick autocannon barrel with a slotted muzzle brake. Turret has always the same size and the turret ring is at the same height in every cell, seen from human eye level, camera slightly below the roof.
Row 1, left: barrel points STRAIGHT AT THE VIEWER, perfect front view, we look into the black round muzzle, barrel strongly foreshortened.
Row 1, center: turret rotated 20 degrees, barrel points toward the viewer and a little to image RIGHT, strong foreshortening.
Row 1, right: rotated 40 degrees, barrel points diagonally toward the viewer and RIGHT, three-quarter view.
Row 2, left: rotated 60 degrees to the RIGHT, barrel longer, we see the side of the turret.
Row 2, center: rotated 78 degrees, almost side view, barrel points RIGHT.
Row 2, right: exact side profile view, barrel horizontal at full length pointing RIGHT.
Style: realistic hand-painted military graphic novel, deep ink shadows, cold blue moonlight on wet steel, warm amber rim light. Barrel must fit completely inside its cell with clear margins.
```

## Defensores de frente · guardia.png

```text
The attached picture shows the style and the Argentine soldier uniform (top right figure: olive green helmet with sky-blue band, green jacket with Argentine flag patch). Draw a NEW game sprite sheet with this soldier SEEN FROM THE FRONT, exact grid of 3 columns by 2 rows, six equal cells, on a perfectly uniform flat pure magenta #FF00FF background. No grid lines, no scenery, no sandbags, no shadows, no text, no white outline.
All six are the same man, waist-up, cropped with a clean horizontal cut at the belt, same scale, centered in the cell.
Row 1, left: aiming his rifle STRAIGHT AT THE VIEWER, front view, foreshortened rifle, one eye behind the sight.
Row 1, center: three-quarter front view, aiming rifle toward the viewer's lower LEFT, muzzle pointing to bottom-left.
Row 1, right: front view, head lowered looking at the rifle held across his chest, inserting a new magazine.
Row 2, left: gunner behind a belt-fed machine gun on a short tripod, front view, the machine gun pointing STRAIGHT AT THE VIEWER, ammunition belt hanging at one side.
Row 2, center: same gunner and machine gun, three-quarter view pointing toward the viewer's lower LEFT.
Row 2, right: ducking down, shoulders hunched, one hand holding his helmet, wincing, facing the viewer.
Style: realistic hand-painted military graphic novel, deep ink shadows, cold blue moonlight, warm amber rim light on the edges.
```

## Trinchera en cuatro estados · trinchera.png

```text
Game sprite sheet, exact grid of 2 columns by 2 rows, four equal cells, on a perfectly uniform flat pure magenta #FF00FF background. No grid lines, no soldiers, no weapons, no text, no white outline, no cast shadow.
SUBJECT: the same military sandbag emplacement seen from the FRONT at human eye level, wide and low (three times wider than tall), a gently curved wall of stacked wet olive sandbags with a flat straight bottom resting on level ground. We only see the front face, never the inside or the top. Same size and position in all four cells.
Top left: intact, a small Argentine flag (sky blue, white with golden sun, sky blue) draped on the front, steel ammo box at one side.
Top right: damaged, two upper bags torn and spilling sand, flag scorched and torn, scorch marks.
Bottom left: badly damaged, a large gap blown in the upper middle, burnt bags, broken planks, flag hanging by a corner.
Bottom right: destroyed, only a low irregular heap of ripped burnt sandbags, broken wood and a bent steel plate.
Style: realistic hand-painted military graphic novel, deep ink shadows, cold blue moonlight from above, warm amber rim light.
```

## Asaltante con lanzacohetes, de espaldas · asaltante.png

```text
The attached picture shows the style and the enemy uniform (bottom right figure: black helmet, black uniform, red scarf). Draw a NEW game sprite sheet of this enemy soldier SEEN FROM BEHIND, carrying a rocket launcher, exact grid of 3 columns by 2 rows, six equal cells, on a perfectly uniform flat pure magenta #FF00FF background. No grid lines, no scenery, no floor, no shadows, no text, no white outline.
Full body including boots in every cell, same scale, feet near the bottom of the cell. Black helmet, black jacket, dark backpack with two spare red-tipped rockets, red scarf tied at the neck, olive rocket launcher tube.
Row 1, left: running away to the RIGHT, side-back view, left leg forward, launcher carried in both hands.
Row 1, center: same run to the RIGHT, right leg forward, opposite stride.
Row 1, right: same run to the RIGHT, legs passing under the body, body at the highest point.
Row 2, left: BACK VIEW kneeling on one knee, launcher on the right shoulder, aiming AWAY from the viewer into the distance and slightly upward. We see his back, his backpack and the rear end of the tube.
Row 2, center: BACK VIEW kneeling, reloading the launcher, tube lowered, holding a red-tipped rocket in one hand.
Row 2, right: lying dead face down on the ground, seen from human eye level, body horizontal, launcher dropped beside him.
Style: realistic hand-painted military graphic novel, deep ink shadows, cold blue moonlight, warm amber rim light.
```

## Giro completo sobre la guía 3D · giro.png

La guía sale de `herramientas/render_torreta.mjs`: 16 ángulos exactos, de 0° a 90° cada 6°. Nano Banana solo pinta encima.

```text
The attached picture is a 3D guide sheet: the SAME tank turret in 16 rotation steps (4 columns by 4 rows) on flat magenta. Repaint this exact sheet as finished hand-painted artwork.
CRITICAL: keep the layout pixel-perfect. Every turret stays in exactly the same position, same size, same angle, same silhouette and same barrel direction and length as in the guide. Do not move, add, remove, rotate or resize anything. It will be played as an animation, so materials, panel lines, bolts, scratches and colors must be IDENTICAL from cell to cell and follow the rotation.
Painting style: realistic military graphic novel, crisp thin dark ink contour lines around every form, deep ink shadows, brushed gunmetal steel in dark blue-gray, bolts and weld seams, a few scratches, copper-brown side plates, one red stripe marking, glowing red lens, black muzzle bore with slotted muzzle brake. Warm amber rim light from the left, cold blue moonlight from the right.
Background stays perfectly uniform flat pure magenta #FF00FF. No grid lines, no text, no floor, no shadows on the background, no smoke.
```

## Jefe de carro en la escotilla · escotilla.png

```text
The attached picture shows the style and the enemy uniform (bottom right figure: black helmet, black uniform, red scarf). Draw a NEW game sprite sheet of an enemy tank commander seen from the FRONT, coming out of an open round tank hatch, exact grid of 3 columns by 1 row, three equal cells, on a perfectly uniform flat pure magenta #FF00FF background. No grid lines, no vehicle, no turret, no floor, no shadows, no text, no white outline.
Each cell: only the man from the waist up, cropped with a clean horizontal cut at the belt, plus the open round steel hatch lid standing vertically right behind his back. Same man, same scale, black padded tanker helmet with goggles and headphones, black jacket, red scarf.
Left cell: holding binoculars to his eyes with red lenses, looking straight at the viewer.
Center cell: shouting an order and pointing his right arm straight toward the viewer, holding a radio handset.
Right cell: hit, body slumped forward over the hatch edge, helmet down, one arm hanging.
Style: realistic hand-painted military graphic novel, deep ink shadows, cold blue moonlight, warm amber rim light.
```
