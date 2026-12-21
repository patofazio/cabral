# CABRAL · Kilómetro cero

Copiá cada bloque completo en Nano Banana. Generá una imagen por vez. Guardalas en `arte/nano-banana/`. Si lo hacés a mano, podés adjuntar el tirador aprobado como referencia de pose para El Vigía. La ventana, el reflejo de la mira, el láser y el disparo se dibujan en el juego.

## Tirador de la Legión · tirador.png

```text
Paint one finished 2D enemy sprite for CABRAL, a gritty Argentine military graphic novel set on a rainy night on Avenida 9 de Julio in Buenos Aires. A veteran Legion marksman has just leaned out of an upper floor to aim at the viewer on the street. Tight chest-up shot from slightly below. His cheek presses into the stock, one intense eye visible under the helmet rim. Worn blue-black ballistic helmet with a chipped steel edge, charcoal balaclava, rain-darkened canvas collar and battered shoulder plates. A sliver of amber light catches his brow.

Square canvas. Helmet near the upper center, shoulders spanning the lower half. A single heavy scoped rifle comes forward in strong foreshortening, aimed almost at us but slightly DOWN and toward IMAGE RIGHT. Show the dark circular scope lens just right of the face at mid-height, and the separate muzzle lower right. Keep the eye, lens and muzzle clearly separated. Both gloved hands hold the same weapon naturally. Crop only the lower torso at the bottom. Leave a small clear margin around the helmet, shoulders and muzzle.

Hand-painted realism with decisive ink shadows, textured brushwork, warm orange rim light from behind and cold blue highlights on wet steel. Bold shapes readable at 50 pixels. No flat polygon art, no cartoon mascot, no 3D render. Isolate on pure uniform solid magenta #FF00FF with crisp edges and zero pink spill. No window, architecture, scenery, floating rain, cast shadow, smoke, laser, lens flare, muzzle flash, crosshair, UI, writing, watermark or border. One character only.
```

## El Vigía · vigia.png

```text
Paint one finished 2D boss sprite for CABRAL, a gritty Argentine military graphic novel set on a rainy night on Avenida 9 de Julio in Buenos Aires. El Vigía is the Legion's veteran sniper commander. He leans forward from an upper floor, aiming down at us with unnerving stillness. Tight chest-up shot from slightly below. Give him a broad, angular graphite helmet with one bold, chipped brass V-shaped inlay above the brow, a narrow strip of red armored visor, black half-mask and a vivid crimson scarf tucked into heavy gunmetal shoulder armor. The brass chevron and red scarf must identify him instantly at 50 pixels. No glowing eyes.

Square canvas. Match the regular marksman's framing if a reference is provided. Helmet near the upper center, shoulders spanning the lower half, cheek against the rifle stock. Both gloved hands hold a single heavy precision rifle in strong foreshortening. Aim almost at the viewer but slightly DOWN and toward IMAGE RIGHT. Dark circular scope lens just right of the face at mid-height, separate muzzle lower right. Keep visor, lens and muzzle clearly separated. Crop only the lower torso at the bottom. Leave a small clear margin around the helmet, shoulders and muzzle.

Hand-painted realism with decisive ink shadows, textured brushwork, warm orange rim light from behind and cold blue highlights on wet steel. Bold readable silhouette. No flat polygon art, no cartoon mascot, no 3D render. Isolate on pure uniform solid magenta #FF00FF with crisp edges and zero pink spill. No window, architecture, scenery, floating rain, cast shadow, smoke, laser, lens flare, muzzle flash, crosshair, UI, writing, watermark or border. One character only.
```

## Desde la raíz del proyecto

`node herramientas/generar-nano.mjs tirador` imprime el prompt sin conectarse. Cambiá `tirador` por `vigia` para el segundo.

Con `GEMINI_API_KEY` configurada en el entorno local, agregá `--generar` para enviar solo ese texto a Google. Cada ejecución puede generar un cargo. El comando guarda el original según el formato recibido, sin sobrescribir archivos. El fondo magenta se quita al preparar los recortes para el juego.
