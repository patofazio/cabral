# CABRAL · Hoja de ruta

La prioridad es que cada lugar de Buenos Aires se reconozca por lo que pasa durante el combate. Mantener la estética de historieta militar, el juego sin conexión y el HTML portátil.

## 1.9 · Impacto

- [x] Dar peso a los disparos con reacciones según la zona de impacto, siluetas de armas en primera persona, fogonazos y vainas diferenciados.
- [x] Permitir que un soldado salga de su cobertura, avance, dispare y vuelva. Preservar el aspecto natural de los rivales, sin nuevos brillos ni contornos.
- [x] Recarga perfecta opcional, barra de controles que se desvanece y entrenamiento por oleada.
- [x] Cámara lenta breve, resumen de oleada y recompensas con la gráfica de la historieta. Se retiró el zoom de la última baja tras revisar el cierre en movimiento.
- [ ] Validar en partidas con jugadores la frecuencia del avance, el tiempo de la recarga perfecta y la lectura con mando y teléfono físicos.

## 1.9.1 · Buenos Aires en 2.5D

- [x] Primer prototipo en Constitución con paralaje, sombras proyectadas, iluminación ambiental y reflejos de las explosiones en el piso mojado. Sin halos nuevos sobre los rivales.
- [x] Extenderlo a los otros seis niveles con detalles propios, movimiento reducido y comparación con B en ambas cámaras.
- [ ] Probar partidas completas en teléfonos y PC de distintas prestaciones. Evaluar la lectura de los rivales al rodar y el rendimiento con lluvia, explosiones y jefes.

## 1.9.2 · Buenos Aires bajo fuego

- [x] Constitución como prueba. Tren tras las rejas, vidriera central, reloj y faroles de primer plano rompibles, con daños persistentes entre las tres oleadas.

### Plan para los seis niveles restantes

Cada lugar tiene un objeto que el jugador puede descubrir con la mira y una reacción propia. Los objetos tienen posición y profundidad independientes. Los edificios pintados conservan su iluminación. Se descartan los cables colgantes y las roturas superpuestas a la fachada.

| Nivel | Interacción | Cómo cambia la escena | Qué comprobar al jugar |
|---|---|---|---|
| 2 · 9 de Julio | Disparar al semáforo y a la señal de calle. | El ámbar se apaga y el cartel oscila con una abolladura en el punto de impacto. Cruzan taxis con luces y reflejos. | El taxi pasa detrás de los combatientes y la señal sigue legible. |
| 3 · Avenida de Mayo | Soltar los dos anclajes del café y romper bombitas por separado. | El primer impacto inclina el cartel, el segundo lo desprende. Una ráfaga levanta hojas. | El segundo disparo se puede apuntar al cartel inclinado. Las luces vecinas siguen encendidas. |
| 4 · Plaza del Congreso | Desprender gajos del jacarandá. | Se abre la copa, caen flores y cada oleada deja más pétalos en el piso. | Un disparo por un hueco de la rama pasa de largo. |
| 5 · Salón del Congreso | Disparar dos veces a una araña. | Primero se apaga y oscila, después cae y levanta polvo. La luz de los vitrales cambia entre oleadas. | La otra araña sigue encendida y el centro de la escalera queda despejado. |
| 6 · Plaza de Mayo | Abrir un hidrante con un disparo a la válvula o una explosión cercana. | Salta la tapa, el chorro pierde presión y queda un charco. Las explosiones agitan las palmeras y los volantes. | El agua nace en la boca del hidrante y cae delante de las cajas también en primera persona. |
| 7 · Balcón del Cabildo | Romper la lente de un reflector y luego vencer el soporte. | Se corta el haz correspondiente y el cabezal queda inclinado. Los haces intactos amplían el barrido en la última oleada. | Cada trípode apoya en la plaza y la luz pasa por debajo de los enemigos. |

**Criterios comunes.** Probar ambas cámaras con V y comparar con B. En campaña, el daño dura hasta reiniciar el nivel. La vista clásica desactiva los blancos del decorado. Las roturas no suman puntos ni dañan a los rivales. El modo de movimiento reducido mantiene las señales visuales de daño sin exigir que se sigan las caídas.

- [ ] Validar en teléfono y con mando si resulta fácil acertarles a las bombitas y a las válvulas. Revisar el volumen de los impactos durante el combate antes de agregar más efectos.

## Instrucción

- [x] Instrucción guiada en Constitución antes de la primera oleada, salteable y repetible desde Entrenamiento.
- [x] Lecciones breves la primera vez que aparecen la furia, el apoyo aéreo, el recalentamiento y los tiradores.
- [ ] Probar con jugadores nuevos si los blancos lejanos se encuentran rápido y si la recarga perfecta se entiende sin ayuda. Revisar la lectura de los carteles en teléfono.

## 1.9.3 · Animaciones y peso del combate

- [ ] Explorar tropiezos, caídas según el impacto, apoyo de Cabral contra los sacos, recargas en primera persona y casquillos que rebotan. Mantener el aspecto natural de los rivales.

## Realidad virtual · Meta Quest 2

- [x] Prototipo en Constitución: el juego se dibuja una vez por ojo y se ve por una tronera fija a la distancia del parapeto. Incluye cobertura al agacharse, tiro desde el control, tablero en la muñeca y ritmo adaptable.
- [ ] Probar en el Quest 2: si marea moverse con el stick y rodar, si los soldados se leen bien de perfil y cuántos cuadros se sostienen con lluvia y explosiones.
- [ ] Según lo que salga, sumar los otros seis niveles, menús dentro del casco y opción para zurdos. Si los soldados planos no alcanzan, evaluar una escena en WebGL con modelos.

## 2.0 · La batalla de Buenos Aires

- Ampliar las articulaciones, las caídas según el impacto, el detalle del arsenal y las transiciones entre cámaras. Probar primero en Canvas y evaluar WebGL si hace falta.
- Extender la gráfica de los jefes a los partes de radio, personajes secundarios, mapa de avance y epílogo. Mantener las escenas salteables.
- Probar un objetivo especial por nivel, con vehículos y enemigos acordes al lugar.

| Lugar | Prototipo de misión |
|---|---|
| Constitución | Defender el último tren hasta completar la evacuación. |
| Obelisco | Localizar tiradores en edificios y despejar la avenida. |
| Avenida de Mayo | Frenar un convoy blindado en movimiento. |
| Plaza del Congreso | Resistir el asedio mientras caen las fachadas. |
| Salón del Congreso | Sobrevivir a un apagón sin apoyo aéreo. |
| Plaza de Mayo | Sostener la posición hasta que lleguen refuerzos. |
| Cabildo | Enfrentar al comandante mientras se destruye el escenario. |

Agregar puntos de control antes de los grandes jefes. Probar que se pueda continuar una partida anterior sin perder progreso y que el reintento conserve las mejoras. Preparar un cierre cinematográfico.

## 2.1 · Gloria eterna

- Especializaciones de granadero, tirador, artillero y comando. Explorar armas a elección, sinergias entre tarjetas, habilidades y equipo secundario.
- Modo de jefes consecutivos, desafío diario con condiciones comunes, rangos, desbloqueos y estadísticas históricas con tarjeta de resultados para compartir.
- Evaluar calificación por sector, rachas con respuestas de audio y efectos progresivos, contrarreloj, supervivencia con modificadores y enemigos de élite.

## Ideas pendientes de decisión

Eventos entre misiones, rutas alternativas, cooperativo local y tabla de posiciones en línea. Antes de sumar servicios externos, resolver cómo preservar el modo sin conexión. Las versiones futuras son propuestas de diseño, sin fecha comprometida.
