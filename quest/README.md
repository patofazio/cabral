# CABRAL VR · prueba en Godot

Una oleada en la Estación Constitución, hecha en Godot 4.7 para Meta Quest 2. Sirve para ver si CABRAL en realidad virtual se siente fluido antes de decidir una versión completa.

Esta carpeta es un proyecto aparte. El juego de navegador está en la carpeta de arriba y no depende de nada de acá.

## Constitución V6

- Mantené el gatillo izquierdo y acercá el cargador por debajo del arma. A mantiene la recarga rápida. En escritorio usá M.
- Los derribos, las intercepciones y las esquivas cargan Furia. Con la barra llena presioná el stick derecho (V en escritorio). Dura seis segundos, ralentiza a los enemigos y permite disparar sin gastar munición.
- Y alterna el contador de rendimiento. El objetivo son 72 Hz en Quest 2. Medí también en combate con ráfagas, granadas y Furia.
- Los modelos de Kenney y los guantes de XR Tools están en constitucion/ciudad y constitucion/guantes. El catálogo de recursos y la plantilla XR quedan fuera del APK. Ver [biblioteca](biblioteca/README.md).

## Interfaz V5.1

El menú y el tablero de muñeca se dibujan con `scripts/interfaz.gd`. Y en el control izquierdo o H en escritorio alterna FPS y tiempo de cuadro. Los avisos de combate tienen prioridad sobre ese indicador.

## Constitución V5

- El aro naranja marca una granada enemiga en vuelo. Tenés 3 segundos en Tranquilo, 2,65 en Normal y 2,3 en Intenso para dispararle. Si la interceptás, la explosión puede alcanzar enemigos y no te hace daño directo.
- El láser turquesa indica que tenés a tiro una bala o una granada. La bala más cercana se destruye primero y las coberturas bloquean la intercepción.
- El tiro propio es instantáneo. La traza celeste dura 105 ms. La cruz blanca marca un impacto en el soldado, la dorada uno en la cabeza y la turquesa una intercepción.

- X en el control izquierdo (Q en escritorio) alterna entre pistola, escopeta de dos tiros y subfusil de 24. Cada arma conserva su cargador. Cambiar de arma interrumpe la recarga.
- Para devolver una granada, sostené el grip cerca de ella y orientá el visor hacia el destino. En escritorio usá F y apuntá con el mouse. El arco celeste pasa a verde al seleccionar un soldado. Soltá antes de que termine la cuenta. El punto de llegada queda fijo al soltar, aunque el enemigo se mueva. B sigue lanzando una granada propia.
- El menú de reintento vuelve a armar la plaza con sus coberturas y barriles.
- Los tres modelos se convierten con `python quest/herramientas/pistola.py` a partir del Ultimate Gun Pack de Quaternius (CC0). Los GLB ya están preparados.

## Controles y dificultades de la V4

En el menú, A cambia la dificultad (R en escritorio) y el gatillo inicia la oleada. Normal es la opción inicial. Tranquilo y Normal permiten un atacante por turno. Intenso permite dos.

- Un toque del grip derecho cambia la postura. Si hay una granada al alcance, agarrarla tiene prioridad. El gatillo te asoma mientras disparás.
- Tras un segundo en cobertura y al menos 1,5 segundos sin recibir daño, recuperás vida hasta 100, 80 o 55 según la dificultad. Cada tres esquivas consecutivas sumás 5 de vida, con un máximo de 100. Recibir daño corta la racha.
- Un silbido indica un roce. Si la bala pasa a menos de 65 cm por un costado, vibra el control de ese lado. Un tiro centrado sobre la cabeza no activa vibración lateral.
- La pistola tiene retroceso visual y expulsa casquillos. La recarga sigue en A. El láser conserva la dirección del control.

## Qué hay

- La plaza de Constitución en 3D: la pintura de la estación al fondo, con su reflejo en el piso mojado. Además, las coberturas y los barriles del nivel, utilería alrededor, faroles, edificios que cierran la plaza y lluvia.
- Tus sacos a medio metro, por tramos. Las explosiones los rompen.
- Diez soldados y granaderos que corren a las coberturas, se esconden, se asoman por arriba o por el costado y tiran ráfagas. Antes de tirar avisan con un brillo en el arma. Las balas tardan en llegar y los sacos las frenan.
- Las granadas enemigas caen arriba de tus sacos. Se agarran con el grip y se tiran con el envión de la mano.

| Acción | Quest | Escritorio |
|---|---|---|
| Cambiar arma | X | Q |
| Disparar | Gatillo derecho | Clic |
| Recargar | A | R |
| Granada | B | G |
| Agacharse / pararse | Agacharte, o tocar el grip derecho | Clic derecho |
| Agarrar una granada | Grip cerca de la granada, soltar para tirarla | F |
| Moverse | Stick izquierdo | A / D |
| Recalibrar | Clic del stick izquierdo | |

## Probarlo en el Quest

1. Activá el modo desarrollador del Quest desde la app Meta Horizon del celular.
2. Conectalo por USB y aceptá la depuración dentro del casco.
3. Instalá el APK:

```powershell
adb install -r quest\build\cabral_constitucion_v51.apk
```

4. En el casco abrí **Biblioteca → Fuentes desconocidas → CABRAL VR**.

## Armar el APK

```powershell
python quest\herramientas\preparar.py
```
```powershell
& "C:\Program Files\Godot\Godot_v4.7.2-stable_win64_console.exe" --headless --path quest --install-android-build-template --export-debug "Meta Quest" build/cabral_constitucion_v51.apk
```

`preparar.py` saca el arte, los sonidos y la escena del juego original, que solo lee. La primera compilación con Gradle descarga dependencias y tarda varios minutos.

## En la PC

- `godot --path quest` abre la vista de escritorio.
- `godot --headless --xr-mode off --path quest -- --prueba` prueba puntería, granadas, cobertura, esquivas, orientación de los roces, rachas, recuperación, límites de ataque y retroceso. El audio y la vibración se evalúan en el visor.
- `godot --xr-mode off --path quest -- --captura=carpeta` guarda capturas del menú, el combate, la cobertura y los objetos.

## Código

| Archivo | Qué hace |
|---|---|
| `scripts/principal.gd` | Arma la escena, VR o escritorio, controles, arma, sacos, explosiones y la oleada |
| `scripts/enemigo.gd` | Un soldado: coberturas, asomarse, avisar y tirar, granadas y caída |
| `scripts/proyectiles.gd` | Trayectorias, cámara lenta, impactos y esquivas |
| `scripts/granada.gd` | Vuelo, mecha, agarrarla, tirarla y explotar |
| `herramientas/preparar.py` | Arte, sonido y escena desde el juego original |
