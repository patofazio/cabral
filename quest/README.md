# CABRAL VR · prueba en Godot

Una oleada en la Estación Constitución, hecha en Godot 4.7 para Meta Quest 2. Sirve para ver si CABRAL en realidad virtual se siente fluido antes de decidir una versión completa.

Esta carpeta es un proyecto aparte. El juego de navegador está en la carpeta de arriba y no depende de nada de acá.

## Qué hay

- La plaza de Constitución en 3D: la pintura de la estación al fondo, con su reflejo en el piso mojado. Además, las coberturas y los barriles del nivel, utilería alrededor, faroles, edificios que cierran la plaza y lluvia.
- Tus sacos a medio metro, por tramos. Las explosiones los rompen.
- Diez soldados y granaderos que corren a las coberturas, se esconden, se asoman por arriba o por el costado y tiran ráfagas. Antes de tirar avisan con un brillo en el arma. Las balas tardan en llegar y los sacos las frenan.
- Las granadas enemigas caen arriba de tus sacos. Se agarran con el grip y se tiran con el envión de la mano.

| Acción | Quest | Escritorio |
|---|---|---|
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
adb install -r quest\build\cabral_vr.apk
```

4. En el casco abrí **Biblioteca → Fuentes desconocidas → CABRAL VR**.

## Armar el APK

```powershell
python quest\herramientas\preparar.py
```
```powershell
& "C:\Program Files\Godot\Godot_v4.7.2-stable_win64_console.exe" --headless --path quest --install-android-build-template --export-debug "Meta Quest" build/cabral_vr.apk
```

`preparar.py` saca el arte, los sonidos y la escena del juego original, que solo lee. La primera compilación con Gradle descarga dependencias y tarda varios minutos.

## En la PC

- `godot --path quest` abre la vista de escritorio.
- `godot --headless --xr-mode off --path quest -- --prueba` comprueba tres cosas: que el tiro pega donde apunta el control, que la granada se agarra y se devuelve, y que los sacos tapan agachado pero no de pie.
- `godot --xr-mode off --path quest -- --captura=carpeta` guarda cuatro capturas.

## Código

| Archivo | Qué hace |
|---|---|
| `scripts/principal.gd` | Arma la escena, VR o escritorio, controles, arma, sacos, explosiones y la oleada |
| `scripts/enemigo.gd` | Un soldado: coberturas, asomarse, avisar y tirar, granadas y caída |
| `scripts/granada.gd` | Vuelo, mecha, agarrarla, tirarla y explotar |
| `herramientas/preparar.py` | Arte, sonido y escena desde el juego original |
