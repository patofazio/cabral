# CABRAL 2.0 · Prompts para Nano Banana 3

Guardá cada resultado en esta misma carpeta (`arte/nano-banana/`) con el **nombre de archivo** indicado, en **PNG con transparencia** y a la **máxima resolución** que permita la herramienta. Yo me encargo de recortar, escalar, entonar y pasar a WebP para que el HTML siga siendo liviano. No hace falta que las medidas den exactas: ajusto el código a lo que salga.

**Orden recomendado:** 1 y 2 primero (son los que más se notan), después 3 y 4. Del 5 en adelante los uso en Alpha 2 y Alpha 3.

**Si algo sale mal:** si aparece texto, logos, piso o fondo, pedí "remove the background / remove all text" sobre la misma imagen. Si la perspectiva no es de perfil puro, repetí con "perfectly flat side elevation, orthographic, no perspective".

---

## Bloque de estilo (va pegado al final de cada prompt)

```
STYLE: painterly digital matte painting that matches a cinematic night scene of a 1900s Beaux-Arts railway terminus in Buenos Aires under rain. Warm sodium-vapor amber light from the front and below, cool blue moonlight rim from above, wet surfaces with fine rain streaks and specular glints, slightly desaturated, gritty and weathered, comic-book military video game look with clean readable silhouettes. Isolated object on a fully TRANSPARENT background (alpha channel), no ground, no floor shadow, no environment, no text, no letters, no numbers, no logos, no brand liveries, no watermark, no light bloom, no lens flare, no glow halos (glows are added in-game).
```

---

## 1 · Locomotora · `tren_locomotora.png`

- Relación de aspecto: **21:9**. La locomotora ocupa **todo el ancho**, centrada en altura, con aire transparente arriba y abajo.
- En el juego se ve de 232 × 86 px. Mira hacia la **derecha** (la trompa a la derecha).

```
Side view of a generic Argentine suburban diesel locomotive from the 1970s-80s, long-hood design with the driver's cab at the RIGHT end and a slightly sloped nose facing right. Perfectly flat side elevation, orthographic, camera perpendicular to the train, no perspective, the whole locomotive fills the full image width. Dark navy-blue weathered steel body, a horizontal cream band at two thirds of the height and a thin red stripe right below it, yellow-and-black diagonal hazard chevrons on the lower part of the nose. Engine-room side grilles with vertical louvers along the long hood, a small roof exhaust stack, two bogies with three wheels each, handrails and steps. The cab windows are dimly lit from inside with a warm light and the silhouette of the driver seated at the right window. Headlight lens on the nose visible but unlit. Rain droplets and grime on the bodywork.
```
+ bloque de estilo

## 2 · Coche de pasajeros · `tren_coche.png`

- Relación de aspecto: **21:9**. El coche ocupa **todo el ancho**. En el juego se ve de 296 × 86 px.
- Importante: las **puertas abiertas** (yo dibujo las hojas que se corren) y **ventanillas encendidas con asientos vacíos** (los pasajeros los sumo aparte, así el coche se va llenando).

```
Side view of a generic Argentine suburban passenger railway coach, perfectly flat side elevation, orthographic, no perspective, the coach fills the full image width. Dark navy-blue weathered steel body with a horizontal cream band and a thin light-blue stripe below it, slightly rounded roof with vents, two bogies with wheels. Exactly two doorways: one at about one third from the left end and one near the right end; both doorways are OPEN and EMPTY, showing a brightly lit warm interior vestibule with a grab pole. Between and beside the doors, a row of six rectangular windows brightly lit from inside with warm yellow-orange light, showing EMPTY seats and luggage racks, NO people. Rain droplets on the glass and on the body, grime near the bottom.
```
+ bloque de estilo

## 3 · Pasajeros sentados (ventanillas) · `pasajeros_ventanilla.png`

- Relación de aspecto: **16:9**, grilla de **4 columnas × 2 filas** (8 figuras), cada una centrada en su celda y apoyada en el borde inferior.
- En el juego cada una mide unos 28 × 26 px dentro de una ventanilla encendida.

```
Sprite sheet, 4 columns by 2 rows, eight different seated train passengers seen from the side through a window, each cut at chest height (head and shoulders only), each centered in its own cell and touching the bottom edge, equal scale. They are BACKLIT dark silhouettes against warm interior light, with a thin warm amber rim light on hair and shoulders and almost no facial detail. Variety: an old man with a flat cap, a woman with a headscarf, a mother hugging a small child, a young man with a hoodie, a woman with curly hair leaning on the glass, a man in a suit with his head down, a teenager with headphones, an elderly woman with glasses. Tired, worried, quiet poses.
```
+ bloque de estilo

## 4 · Guarda con farol · `guarda_farol.png`

- Relación de aspecto: **16:9**, **5 cuadros** en fila: 4 de caminata hacia la derecha y 1 quieto levantando el farol (seña al maquinista).
- Todos del mismo tamaño, pies en el borde inferior. En el juego mide unos 39 px de alto.

```
Sprite sheet in a single horizontal row of five frames of the same Argentine railway guard, full body, side view facing RIGHT, equal scale, feet on the bottom edge of each frame, evenly spaced. Frames 1-4: a smooth walking cycle (contact, passing, contact, passing). Frame 5: standing still, raising an old railway hand lantern high toward the right as a signal. Dark uniform coat, peaked cap, reflective orange stripe across the chest, carrying a small metal railway lantern in the right hand (lantern glass unlit, glow added in-game). Backlit dark silhouette with a thin warm amber rim light, minimal interior detail.
```
+ bloque de estilo

## 5 a 9 · Gente en el andén (caminata) · `pasajero_<tipo>.png`

Mismo formato para los cinco: **16:9**, **4 cuadros** de caminata en fila, mirando a la **derecha**, mismo tamaño, pies en el borde inferior. En el juego miden de 23 a 40 px de alto: lo que importa es la silueta.

Prompt base (cambiá solo la línea **CHARACTER**):

```
Sprite sheet in a single horizontal row of four frames of the same person, full body, side view walking to the RIGHT in a hurried evacuation walk, equal scale, feet on the bottom edge of each frame, evenly spaced, smooth walk cycle (contact, passing, contact, passing). CHARACTER: <...>. Backlit dark silhouette with a thin warm amber rim light on the edges, minimal interior detail, clothing for a cold rainy night.
```
+ bloque de estilo

| Archivo | CHARACTER |
|---|---|
| `pasajero_valija.png` | a man in a long coat dragging a heavy suitcase |
| `pasajero_madre.png` | a woman in a raincoat holding the hand of a small child walking beside her (both in every frame, the child on her far side, slightly behind) |
| `pasajero_mochila.png` | a young woman with a big backpack and a hood up |
| `pasajero_anciano.png` | an elderly man with a cane and a hat, walking slowly, helped by nobody |
| `pasajero_bulto.png` | a man carrying a bundle of blankets on his shoulder and a plastic bag |

---

## 12 · Pavés de los escuderos · `paves_legion.png` (pedido nuevo)

- Relación de aspecto: **9:16**. El escudo ocupa **todo el alto**, centrado, de frente a la cámara.
- En el juego mide unos 37 × 60 px y está a 20 m. Ahora es un dibujo provisorio hecho en código. Con este archivo lo reemplazo sin tocar la jugabilidad.

```
Front view of a single heavy ballistic riot shield standing upright, seen straight on from the front, perfectly flat, no perspective, filling the full image height. Tall rectangle with rounded corners, matte dark gunmetal steel with a thick black rubber rim, a narrow armored glass viewport slot near the top, a horizontal dark-red stripe below the viewport and a simple abstract dark-red emblem in the middle (no letters), heavy rivets on the corners and edges, many bullet dents and scratches with bright bare metal in the impacts, rain droplets and grime, wet reflections of warm amber light on the lower half and cool blue light on the top edge.
```
+ bloque de estilo

## 13 · Viñeta de cierre «Último tren» · `vineta_ultimo_tren.png` (pedido nuevo)

- Relación de aspecto: **5:4**, **sin transparencia**: es la placa entera de la historieta.
- En el juego ocupa el cuadro izquierdo de la viñeta final, de unos 700 × 590 px. Le sumo el movimiento: acercamiento lento, humo, la bocina «¡TUUUUT!», trama de puntos y el recuadro de texto abajo. Dejá **el 20 % inferior más oscuro y sin detalles importantes**, porque ahí va el texto.

```
Comic book panel illustration, cinematic night scene at Constitución railway station in Buenos Aires during a war. In the left foreground, seen from behind and from the waist up, a lone Argentine soldier with a maroon beret, olive camouflage uniform, a small Argentine flag patch on the shoulder and a pistol lowered in his right hand, watching. In the middle ground, the last evacuation train is leaving the station along straight rails toward the right background: we see the rear of the last coach with two glowing red tail lights and a lit rear window with a few silhouettes of passengers waving, the rest of the dark navy-blue train receding in one-point perspective, a plume of diesel smoke and steam rising from the distant locomotive. Behind, the monumental Beaux-Arts station facade with its great glass arch and clock, damaged by the fighting, warm amber lamps, wet reflective platform and rails, light rain. The bottom fifth of the image is a darker wet ground with no important details. Dramatic hopeful mood, the battle continues in the city. No text, no letters, no speech balloons, no logos, no watermark, no frame border.
```
+ bloque de estilo, **cambiando** «Isolated object on a fully TRANSPARENT background…» por «Full scene, no transparency».

## 14 · Bomba del zapador · `bomba_zapador.png` (pedido nuevo)

- Relación de aspecto: **4:3**, **con transparencia**. En el juego mide unos 22 × 16 px en las manos del zapador y unos 45 px cuando vuela hacia la reja, así que tiene que leerse como silueta.

```
A single improvised demolition charge seen from the front and slightly above: a battered dark olive metal box strapped with four thick red dynamite sticks on top, yellow-and-black hazard tape around the middle, a small red digital timer display, a coiled detonator wire and a short fuse sparking at one end, one bright red indicator lamp (lens unlit, the glow is added in-game). Rugged military look, rain droplets and grime.
```
+ bloque de estilo

## Para Alpha 3 (cuando lleguemos)

### 10 · Humo de la locomotora · `humo_tren.png`

- **1:1**, una sola bocanada aislada, semitransparente en los bordes.

```
A single isolated puff of diesel exhaust smoke mixed with steam, soft volumetric cloud, dark grey core fading to light warm grey edges, lit by warm amber light from below and cool blue from above, semi-transparent soft edges with real alpha falloff, centered, on a fully TRANSPARENT background, no text.
```

### 11 · Chispas de freno · `chispas_rieles.png`

- **21:9**, un abanico de chispas horizontal.

```
A horizontal fan of bright orange-white sparks flying from steel wheels braking on a rail, thin motion streaks, tiny glowing particles, isolated on a fully TRANSPARENT background, no wheels, no rail, no text.
```
