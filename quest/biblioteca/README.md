# Biblioteca de CABRAL VR

Godot ignora esta carpeta con .gdignore. Para usar un modelo copiá sólo el GLB elegido a constitucion y verificá su escala y su costo desde el visor.

- packs contiene 78 modelos GLB de Kenney (CC0). Selección de City Kit Commercial, City Kit Roads y Car Kit. Fuente de descarga https://github.com/Hidencod/tge-assets/tree/910146fb1a9e598f9eafd3bf0fa6ef8294d5f693 . Ver kenney-licencia.txt.
- xr.zip contiene Godot XR Tools 4.5.2. Las poses de los controles se tomaron de animations/left y animations/right. Ver XR-LICENSE.txt (MIT). Los guantes y la textura de Miodrag Sejic son CC0 según License.md. Fuente https://github.com/GodotVR/godot-xr-tools/tree/master/addons/godot-xr-tools/hands
- xr-template.zip contiene el proyecto de referencia de https://github.com/GodotVR/godot-xr-template (rama main). Está separado de la configuración OpenXR de CABRAL.

## Transporte e infantería de V6.1

Fuentes CC0 originales guardadas en transporte/.

- [Character Soldier de Quaternius](https://poly.pizza/m/PpLF4rt4ah) en soldier.glb. Desde quest, ejecutar python herramientas/soldado.py con NumPy para regenerar constitucion/soldado.glb.
- [Public Transport Pack de Quaternius](https://quaternius.com/packs/publictransport). Bus y SchoolBus en FBX y Blend del [espejo](https://github.com/beep2bleep/FreeAssetsByKenneyNLandQuaternius/tree/dea756baf3b3a4889d8c245e456a4791f961578a). Sólo Bus se usa en la escena.
- Kenney Car Kit (police.glb) y Mini Arena (mini.glb, alternativa sin uso) del mismo espejo de Kenney señalado arriba. Las fuentes para la conversión de vehículos están en constitucion/ciudad. Después de importar, ejecutar Godot con --headless --xr-mode off --script herramientas/transporte.gd para obtener colectivo.res y patrulla.res.
