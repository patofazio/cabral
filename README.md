# CABRAL
**Soldado heroico.** Shooter arcade de coberturas en una Buenos Aires tomada. Siete niveles, de la Estación Constitución al balcón del Cabildo.

![Portada](arte/CABRAL-portada.jpg)

## Jugar
Cloná o descargá el repositorio y abrí `index.html` con doble clic. No se instala nada y funciona sin internet.

Para compartirlo como un solo archivo, corré `npm run build` y pasá `dist/CABRAL.html`.

### 1.9.2 · Buenos Aires bajo fuego

Entrá a **Entrenamiento → Estación Constitución → Oleada 1** con **Escenarios en 2.5D** activado. Mirá detrás de las rejas cuando escuches la bocina. Probá dispararles a los dos faroles suspendidos, al reloj y a la vidriera del arco.

En los otros niveles, probá el semáforo de la 9 de Julio, las bombitas y el cartel del café, el jacarandá de la plaza, las arañas del Salón, los hidrantes de Plaza de Mayo y los reflectores del Cabildo. El cartel del café, las arañas y los reflectores tienen dos etapas de daño. [Guía por nivel](HOJA-DE-RUTA.md#plan-para-los-seis-niveles-restantes).

En **Campaña** el daño dura las tres oleadas de la misión. Reiniciar el nivel restaura el escenario. Entrenamiento termina al completar la oleada elegida. Con movimiento reducido se conservan las roturas y el sonido, y se reducen las animaciones ambientales.

### Escenarios en 2.5D

En **Entrenamiento** podés entrar a cualquier escenario y oleada. Desplazate con A y D, cambiá de cámara con V y mantené **B** en el teclado para comparar con la vista clásica sin reiniciar la partida. En **Opciones → Escenarios en 2.5D** podés apagar el efecto en todos los modos. El juego conserva la elección que hiciste en la prueba de Constitución.

Fijate cómo pasan los faroles de Constitución, el semáforo de la 9 de Julio y el cartel del café en Avenida de Mayo al moverte. En el Congreso caen flores de jacarandá afuera y entra luz por los vitrales del Salón. Desde la Plaza de Mayo se ven las palmeras en primer plano y, desde el Cabildo, los reflectores que recorren la plaza. Al explotar un barril cambian las sombras y los reflejos del piso.

| Acción | Teclado y mouse | Mando | Táctil |
|---|---|---|---|
| Moverse / correr | A D / Shift | Stick izquierdo (a fondo corre) | ◀ ▶ |
| Apuntar / disparar | Mouse / clic | Stick derecho / RT | Tocar la pantalla |
| Cubrirse | S o clic derecho | LT | Cubrir |
| Tirar agachado | Cubrirse + disparar | LT + RT | Cubrir + tocar la pantalla |
| Rodar | Espacio | A | Rodar |
| Granada, o devolver una | G | RB | Granada |
| Recargar | R | X | Recarga |
| Furia (en primera persona) | Q | Y | Furia |
| Apoyo aéreo | E | LB | Aviones |
| Cambiar cámara | V | B o R3 | Vista |
| Pausa | Esc | Start | Botón de pausa |

**Modos:** Campaña (7 niveles, 21 oleadas, se guarda al empezar cada nivel), Balcón infinito y Desafío 32.
**Dificultades:** Recluta, Soldado y Heroico. Cada una tiene su propio récord.

**Entrenamiento.** Elegí cualquiera de las 21 oleadas desde la portada. Empezás con el arma del nivel sin mejoras y al final podés repetir o elegir otra. No afecta la campaña, los récords ni las medallas.

**Recarga perfecta.** Volvé a pulsar R, X en el mando o Recarga en pantalla cuando la marca de la mira pase por el tramo verde. Completás el cargador y enfriás el arma de inmediato. Hay un intento por recarga. Si lo dejás pasar o le errás, la recarga termina normalmente.

La barra de teclado se desvanece durante la partida. Para volver a verla, llevá la mira al borde inferior o pausá. En las tarjetas de mejora, el segmento rojo indica el nivel que vas a obtener. Elegí con 1, 2 o 3, con clic, tocando la tarjeta o con el mando.

### Realidad virtual (prototipo)

En el navegador de Meta Quest 2 aparece **JUGAR EN VR · CONSTITUCIÓN** en la portada. Ponete de pie con espacio libre alrededor y mirá hacia donde querés tener la tronera al tocar el botón.

| Acción | Quest |
|---|---|
| Disparar | Gatillo derecho |
| Cubrirse | Agacharte, o tocar el grip derecho (otra vez para pararte) |
| Devolver una granada | Agarrarla de arriba de los sacos con el grip y tirarla |
| Moverse / rodar | Stick izquierdo / grip izquierdo, o correrte con el cuerpo |
| Recargar / granada | A / B |
| Furia / apoyo aéreo | X / Y |
| Recalibrar la altura | Clic del stick izquierdo |

WebXR requiere HTTPS. Para probarlo, abrí la página publicada en el navegador del Quest o conectá el casco por USB y usá `adb reverse tcp:8123 tcp:8123` con `npm run dev`. En la PC, `http://127.0.0.1:8123/?vr` abre una vista de prueba con los dos ojos lado a lado. El mouse apunta, el clic derecho te agacha, J y L te asoman, K te agacha de verdad, U y O giran la cabeza, F agarra una granada y Esc sale.

Las ideas para las próximas versiones están en la [hoja de ruta](HOJA-DE-RUTA.md).

## Desarrollar
Hace falta Node 22 o superior, Python (solo para el servidor local) y Chrome. No hay dependencias que instalar.

```
npm run dev      # http://127.0.0.1:8123, sobre el código
npm run build    # arma dist/CABRAL.html
npm test         # arma y juega el juego entero en Chrome, sobre el código y sobre el archivo final
```

### Carpetas
| | |
|---|---|
| `index.html`, `src/` | El juego |
| `assets/` | Imágenes que carga el juego |
| `arte/` | Originales en alta, portada y material sin usar |
| `herramientas/` | Build, pruebas y generadores de arte |
| `archivo/` | Versiones anteriores (fuera de git) |

### Código
Son scripts clásicos que comparten ámbito y se cargan en el orden de `index.html`. No son módulos ES a propósito: así `index.html` también abre con doble clic.

| Archivo | Qué hace |
|---|---|
| `progreso.js` | Opciones, dificultad, partida guardada, récords y medallas |
| `game.js` | Simulación: cámara, enemigos, disparos, estados y controles |
| `campana.js` | Armas, escenarios, orden de los niveles y derrumbes |
| `historia.js` | Textos de cada nivel, final y grados |
| `render.js` | Dibujo de la escena y bucle principal |
| `impacto.js` | Recarga perfecta, reacción al impacto, barra de controles y resumen de oleada |
| `constitucion.js` | Capas de la estación, iluminación, sombras y pavimento mojado |
| `cielo.js`, `aviones.js`, `ambiente.js` | Tormenta, F-16 y clima |
| `camiones.js` | Hidrante y blindado |
| `derrumbe.js` | Bloques que caen, cornisas y rotura de las coberturas |
| `barricada.js` | Los sacos propios: cómo se ven enteros, dañados y reventados |
| `asomo.js` | Tirar agachado: cuándo se asoma, cuánto se expone y cómo se mueve |
| `sangre.js` | Salpicaduras, charcos y manchas |
| `furia.js` | Cómo se ve la furia y cuánto daño deja pasar |
| `calor.js` | Temperatura de las automáticas: cuánto aguantan, sonido, caño, mira y medidor |
| `radio.js` | La radio del apoyo aéreo, en las dos cámaras |
| `cabral.js` | Cabral en tercera persona: esqueleto, agachado, carrera y rodada |
| `equipo.js`, `guante.js`, `premio.js` | Armas en primera persona y pantalla de premio |
| `mando.js` | Mando, vibración y ayuda de puntería |
| `vr.js` | Realidad virtual: un dibujo por ojo, tiro desde el control, controles del Quest y vista de prueba |
| `paneles.js`, `portada.js` | Menús, opciones, medallas, logo y música |
| `audio.js`, `foley.js` | Mezcla, secuenciador y efectos |
| `bancoFx.js`, `grabaciones.js` | Grabaciones locales, variaciones y reproducción espacial |
| `orquesta.js`, `muestras.js` | Instrumentos grabados y ambiente |
| `asedio.js` | Demoledor, pulsos y estado de los sacos |
| `tactica.js` | Lo que los enemigos entienden de vos, y el capitán |
| `comandante.js`, `maniobras.js`, `duelo.js` | El jefe: decisiones, ataques que cruzan la calle y armadura |
| `presentacion.js` | Entrada en escena de los enemigos grandes |
| `art.js` | Coordenadas de los sprites. Lo genera `empaquetar.py`: no editar a mano |

**Agregar un nivel:** sumá el escenario en `SCENES` (con `suelo`, la altura en pantalla donde empieza el piso pintado), su id en `routeIds`, un parte en `PARTES`, un número romano en `ROMANOS` y la cantidad de enemigos en `beginRound`.

**Agregar un ataque al comandante:** sumá una entrada en `ATAQUES` (`comandante.js`) con la fase, cuánto conviene y cómo empieza, su rama en `thinkCommander` y, si marca un lugar, su aviso en `avisoPeligro`.

**Publicar una versión:** subí el número en `package.json` y en `VERSION` (`src/progreso.js`). El build avisa si no coinciden.

## Música
La «Marcha de San Lorenzo» de Cayetano Alberto Silva tiene un arreglo con instrumentos grabados. Consultá los [créditos de audio](CREDITOS-AUDIO.md).

Por defecto, las oleadas se juegan sin música. En Opciones podés activar «Música del comandante» para escuchar el tema del duelo sin activar «Música durante el combate». La tecla N controla toda la música.
