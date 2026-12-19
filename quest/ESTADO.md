# CABRAL VR · estado para seguir el trabajo

Actualizado el 19/12/2026. Repo: `E:\cabal_congreso_fpv`, rama `main`, remoto `https://github.com/patofazio/cabral` (privado o con Pages activo). Los textos del juego van en español rioplatense con voseo.

## Estado actual · Constitución V6.2

- El menú muestra V6.2. La fachada y su reflejo comparten arte/estacion_lowpoly.png (1672 × 613, RGBA, mipmaps, ETC2 en Android). Se compensó el margen transparente inferior al posicionar ambos planos. La versión fotográfica se conserva como respaldo fuera del APK.
- Prueba automática de Godot superada. Revisadas las capturas de escritorio [menú](build/godot_menu_quest.png) y [combate](build/godot_2_combate.png). Falta medir el rendimiento durante el combate en el visor.
- [APK V6.2](build/cabral_constitucion_v62.apk) firmado e instalado en Quest 2 por ADB. Android confirmó 0.6.2. SHA-256 local y del visor idénticos (cd2879aff6289985a3ed83c0a0d899bdb0a6257044768b3306164d2e6e02e1d0). El visor bloqueó el arranque automático al no detectar los mandos. Pendiente confirmar el inicio en VR. Mantener este archivo actualizado con cada cambio.

## Cambios incluidos desde V6.1

- V6.1 integra el soldado de Quaternius con carrera, disparo, agachado, reacción y caída. El gesto de lanzamiento reutiliza el clip Punch. Hombreras naranjas para el granadero. Ajuste de colisión de cabeza, aviso de disparo y recorte bajo el asfalto. Mini Arena queda como alternativa en la biblioteca.
- Se sumaron un colectivo de Quaternius adaptado con pintura roja y crema y cartel ficticio de línea 60 a Constitución, y un patrullero Kenney con balizas. Una superficie por vehículo, 1530 y 2304 triángulos respectivamente. [Fuentes y conversión](biblioteca/README.md).
- Verificado en escritorio con --prueba y capturas de Godot. Falta probar en el visor la alineación de impactos, la legibilidad de los avisos y los FPS con carga. Objetivo de 72 Hz.

## Regla principal

**El juego original de navegador no se toca.** Vive en la raíz (`index.html`, `src/`, `assets/`, `herramientas/`) y se publica en GitHub Pages (`https://patofazio.github.io/cabral/`). Todo el trabajo para Quest va en `quest/`. `quest/herramientas/preparar.py` solo **lee** `../assets` y `../src`.

## Qué hay

### 1. Prototipo WebXR en el juego web (`src/vr.js`, ya publicado)
- Botón **JUGAR EN VR · CONSTITUCIÓN** en la portada, solo donde hay WebXR (`?vr` abre una vista de prueba en PC).
- Dibuja el juego 2D una vez por ojo y lo muestra como fondo. Alrededor hay sacos 3D, utilería y lluvia.
- **Veredicto del usuario:** en el Quest 2 se ve lento y tironeado, porque Canvas 2D dibujado dos veces por cuadro no entra en el tiempo. Queda como experimento: **no seguir por este camino**. Tiene una prueba en `herramientas/probar.mjs` ("en VR el tiro sale del control…").

### 2. Prueba nativa en Godot 4.7.2 (`quest/`, camino elegido)
Una oleada en la Estación Constitución en 3D, con exportación a APK con OpenXR.
- `scripts/principal.gd`: arma la escena por código. Maneja VR o escritorio, controles, pistola, mira láser, sacos, explosiones, oleada, tablero en la muñeca y carteles. Incluye `--prueba` y `--captura=`.
- `scripts/enemigo.gd`: soldado plano (Sprite3D con el arte del juego) que mira hacia la cabeza del jugador sin hacer de billboard. Corre a coberturas, se esconde, se asoma por arriba o por el costado, avisa con un brillo, tira ráfagas y el granadero lanza granadas.
- `scripts/granada.gd`: vuelo en arco hasta arriba de los sacos, mecha, agarrarla con el grip, tirarla con la velocidad de la mano y explosión.
- `scripts/construir.gd`: utilería 3D procedural con texturas generadas. Sacos con MultiMesh, trabados y en dos hileras; cajas, barrera, columna, tambores, auto y barril.
- `herramientas/preparar.py`: arma `arte/` (la fachada de la estación con bordes fundidos, los soldados armados en su pose de reposo desde el rig del juego y la utilería), `sonido/` (WAV CC0 sacados de `src/bancoFx.js`, más una explosión y un pitido sintetizados) y `datos/escena.json` (coberturas y barriles de Constitución en metros).
- Coordenadas: el jugador está en el origen mirando a −Z. Los sacos propios quedan en z = −0,55, con el borde de arriba a la altura de la cabeza de pie menos 0,33 m. Las coberturas del nivel van de 7 a 15 m y la fachada a 23,8 m, con su reflejo debajo de un piso semitransparente.
- Capas de física: 1 = mundo (coberturas, barriles, enemigos, granadas); 2 = sacos propios. Los disparos usan `intersect_ray` con `collide_with_areas`. Las balas enemigas se frenan si los sacos quedan entre la boca del arma y la cabeza.
- Renderizador: Compatibility (GL), como recomienda Godot para Quest. OpenXR con el cargador Khronos integrado, sin el plugin de vendors de Meta.

## Controles en Quest
Gatillo derecho: disparar · A: recargar · B: tirar granada · grip derecho: agacharse o pararse (o agarrar una granada si hay una cerca) · grip izquierdo: agarrar granada · stick izquierdo: moverse de costado · clic del stick izquierdo: recalibrar la altura. En escritorio: mouse para apuntar, clic para disparar, clic derecho para agacharse, R recarga, G granada, F agarrar, A y D para moverse.

## Herramientas instaladas
- Godot: `C:\Program Files\Godot\Godot_v4.7.2-stable_win64_console.exe`. Tiene plantillas de Android y Windows. **Faltan las web.**
- JDK 17: `C:\Program Files\Microsoft\jdk-17.0.21.21-hotspot`
- Android SDK: `C:\Users\Fisho\AppData\Local\Android\Sdk` (build-tools 36, platforms hasta 36)
- Keystore de depuración: `C:\Users\Fisho\AppData\Roaming\Godot\keystores\debug.keystore` (clave `android`)
- Python con Pillow, para `preparar.py`

## Comandos (desde `E:\cabal_congreso_fpv\quest`)
```powershell
python herramientas\preparar.py
```
```powershell
& "C:\Program Files\Godot\Godot_v4.7.2-stable_win64_console.exe" --headless --path . --import
```
```powershell
& "C:\Program Files\Godot\Godot_v4.7.2-stable_win64_console.exe" --headless --xr-mode off --path . -- --prueba
```
Tiene que imprimir `PRUEBA OK`. Comprueba que el tiro pega donde apunta, que la granada se agarra y se tira, y que los sacos tapan agachado pero no de pie.
```powershell
& "C:\Program Files\Godot\Godot_v4.7.2-stable_win64_console.exe" --xr-mode off --path . -- --captura=C:\ruta\carpeta
```
Guarda `godot_1_espera.png`, `godot_2_combate.png`, `godot_3_agachado.png` y `godot_4_costado.png`.
```powershell
& "C:\Program Files\Godot\Godot_v4.7.2-stable_win64_console.exe" --headless --path . --install-android-build-template --export-debug "Meta Quest" build/cabral_vr.apk
```
Notas sobre la exportación:
- La primera vez Gradle tarda varios minutos.
- **Godot a veces no termina después de exportar.** Si pasa, revisá la fecha de `build/cabral_vr.apk` y su contenido (`unzip -l`) y cortá el proceso.
- `android/`, `build/` y `.godot/` están en `.gitignore`.

## Conexión ADB con el Quest 2
- adb: `C:\Users\Fisho\AppData\Local\Android\Sdk\platform-tools\adb.exe`
- Equipo: Quest 2, número de serie `1WMHHB63VX2281`, por USB. Ya autorizó esta PC. Si aparece `unauthorized`, hay que aceptar "Permitir depuración USB" dentro del casco.
- Paquete: `com.patofazio.cabralvr`
```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" devices -l
```
```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r build\cabral_vr.apk
```
```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" shell monkey -p com.patofazio.cabralvr -c android.intent.category.LAUNCHER 1
```
```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" logcat -d -s godot:*
```
- Si `logcat` muestra `app_launch_blocked_controller_required`, el Quest pide los controles: hay que despertarlos y abrir el juego desde **Biblioteca → Fuentes desconocidas → CABRAL VR**.
- Para ver cierres inesperados: `adb logcat -d -b crash`, o filtrar por `SIGSEGV` y `SCRIPT ERROR`.

## Historial
- 19/12/2026: commit con todo el trabajo de V5 a V6.2 (armas, Furia, guantes, infantería de Quaternius, vehículos, interfaz, biblioteca). Subido a `origin/main`. Los zip de XR Tools de `biblioteca/` quedan fuera de git (`quest/.gitignore`).
- `97e2b1b` sacos y utilería en 3D, soldados que no giran con la cabeza, mira y arreglo del cierre.
- `c9f46cb` prueba en Godot.
- `0202e3b` y `6555c42` prototipo WebXR en el juego web. Subidos y publicados en Pages.
- `muestras/` (en la raíz) sigue sin seguimiento: no se sabe de dónde salió y repite `quest/constitucion/puesto.glb`. Confirmar con el usuario antes de usarla o borrarla.

## Lo que dijo el usuario en la última prueba en el casco (antes de `97e2b1b`)
- Se veía mal: los props giraban con la cabeza (eran billboards), no había mira, los sacos eran planos y el juego se cerraba solo. Todo eso está arreglado en `97e2b1b`, **pero todavía no lo probó en el casco**.

## Pendiente o ideas
1. Que el usuario pruebe `97e2b1b` en el Quest y anote los ms y la fluidez del tablero.
2. **Soldados y pistola en 3D.** Hacen falta modelos animados y una pistola con recarga realista (sacar el cargador, meter otro con la otra mano, tirar de la corredera). Hay opciones CC0, como Kenney, Quaternius o Sketchfab en glTF. **Antes de descargar algo hay que pedirle permiso al usuario** y decirle qué es, de dónde viene, la licencia y el peso.
3. El APK de depuración pesa 90 MB: comprimir texturas (ETC2/ASTC) y sonidos, y exportar en release.
4. Exportación web de Godot: faltan las plantillas web (Editor → Administrar plantillas de exportación) y una versión sin hilos para GitHub Pages.
5. Si el Quest abriera la app como ventana plana, sumar el plugin OpenXR Vendors (requiere Gradle).
6. La fachada de la estación sigue siendo una pintura plana a 24 m.

## Forma de trabajo acordada
- No tocar el juego original.
- Hacer commit o subir cambios solo cuando lo pide el usuario. Los mensajes van en español y terminan con `Co-Authored-By` del agente.
- Probar antes de decir que algo está listo: `--prueba`, capturas y `logcat` en el casco.


## Avance V5 · Constitución

- [x] Asistencia para devolver granadas con el visor, arco predictivo, aviso de objetivo y cuenta regresiva. Reemplaza la medición de velocidad de la mano para las devoluciones.
- [x] Pistola, escopeta y subfusil con munición independiente, retroceso, casquillos y cambio con X.
- [x] Reinicio de barriles y coberturas al reintentar.
- [x] Pruebas automáticas de escritorio de trayectoria, cambio de arma y reinicio.
- [x] Aro de granada en vuelo, intercepción de balas, disparos instantáneos con confirmación de impacto y pruebas de oclusión.
- [ ] Validar en Quest 2 el alcance y la selección de objetivo con ambas manos. Comparar FPS al cambiar de arma y disparar ráfagas.
- [x] Recarga manual opcional y enemigos 3D con animación por código.

## Interfaz V5.1

Se instaló y verificó por ADB `build/cabral_constitucion_v51.apk` (Android 0.5.1). El menú indica V5.1 arriba a la derecha. Y alterna el indicador de rendimiento. El arranque de OpenXR registró 89–90 FPS en espera y una advertencia sobre imágenes submuestreadas para foveación. Falta medir en combate y comprobar la lectura del tablero en VR.

## Constitución V6

Se instaló por ADB build/cabral_constitucion_v6.apk (0.6.0). SHA-256 verificado contra base.apk del visor. La prueba automática de Godot pasó en escritorio. El sistema de Quest pidió despertar los mandos en el primer intento de apertura.

- Se priorizan modelos listos para reutilizar. Ver [biblioteca](biblioteca/README.md) para las fuentes y licencias. Ocho modelos urbanos de Kenney en uso y guantes de XR Tools con poses para los dos controles. La estación conserva la fachada fotográfica.
- Enemigos 3D propios animados por código, corredera de pistola, recarga manual opcional, Furia, combos, restos y tormenta. Ver controles en README.md.
- Falta medir la cadencia en combate con Y y validar la posición de ambos guantes en el visor. La versión anterior está en build/cabral_constitucion_v51.apk.
