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

## Personajes y animaciones universales de Quaternius (19/12/2026)

Versiones gratis (Standard), CC0. Se bajaron de itch.io con "No thanks, just take me to the downloads". Los zip quedan fuera de git y lo extraído está en ual1/ y ubc/.

- [Universal Animation Library](https://quaternius.itch.io/universal-animation-library), Standard v3.0 (16/06/2026), 15 MB. ual1/.../Unreal-Godot/UAL1_Standard.glb (sin root motion) y UAL1_Standard_RM.glb (con root motion). Trae 43 animaciones sobre un maniquí de 13.744 triángulos. Las útiles para combate son Pistol_Idle_Loop, Pistol_Aim_Up/Neutral/Down, Pistol_Shoot, Pistol_Reload, Crouch_Idle_Loop, Crouch_Fwd_Loop, Hit_Chest, Hit_Head, Death01, Jog_Fwd_Loop, Sprint_Loop, Walk_Loop y Roll. No hay animaciones de fusil. Pro (USD 9,99) trae las más de 120; no está verificado si incluye fusil.
- [Universal Base Characters](https://quaternius.itch.io/universal-base-characters), Standard (16/12/2025), 122 MB. Solo trae los cuerpos Superhero_Male y Superhero_Female en glTF (14.318 triángulos el masculino), con texturas, cejas y 8 peinados. Las proporciones normales y adolescentes vienen en Source (USD 19,99).
- Los dos usan el mismo esqueleto de 65 huesos (root, pelvis, spine_01…), así que las animaciones se aplican al personaje sin reasignar huesos.
