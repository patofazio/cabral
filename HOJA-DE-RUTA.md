# CABRAL · Hoja de ruta

La prioridad es que cada lugar de Buenos Aires se reconozca por lo que pasa durante el combate. Mantener la estética de historieta militar, el juego sin conexión y el HTML portátil.

**Alcance para esta versión y las siguientes.** CABRAL web incluye la pantalla y el prototipo WebXR de `src/vr.js`. Las mejoras del motor son comunes. Adaptar la presentación y los controles cuando lo requiera cada vista. El prototipo WebXR puede avanzar a su ritmo sin frenar la campaña web. Quest nativo vive en `quest/` y se desarrolla por separado.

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

- [x] Reservar la instrucción guiada de Constitución y la guía de combate para **Entrenamiento**. Se abren a pedido, se pueden cerrar y se pueden repetir.
- [x] Mantener el campo de tiro libre en todos los modos. Los consejos quedan en la guía y los avisos de medallas esperan a que termine la acción. Toda presentación de jefe debe congelar el combate desde el primer cuadro y poder saltearse.
- [ ] Probar con jugadores nuevos si los blancos lejanos se encuentran rápido y si la recarga perfecta se entiende sin ayuda. Revisar la lectura de los carteles en teléfono.

## 1.9.3 · Peso del combate (web, cerrada)

Que se sienta la diferencia entre disparar una pistola y sostener una ráfaga de la MG. Mantener Canvas 2D, el aspecto natural de los rivales y las dos cámaras.

- [x] Diferenciar el tropiezo por un tiro en la pierna, el golpe de torso y la caída por un disparo a la cabeza. Tener en cuenta el lado del impacto y el arma. Conservar la trayectoria de las explosiones.
- [x] Articular el brazo y la pierna afectados, dar peso al apoyo de Cabral sobre los sacos y distinguir los tramos destruidos.
- [x] Mostrar la extracción, el cambio de cargador y el cierre en primera persona al ritmo del sonido. Respetar la recarga perfecta y la mejora de manos.
- [x] Diferenciar el retroceso, el humo residual y las vainas. Sincronizar el sonido con el primer rebote.
- [x] Suavizar el cambio manual de cámara sin desviar la mira. Conservar el regreso de la furia a la vista anterior.
- [x] En la estación de WebXR, animar la pistola en la mano, mostrar las vainas en la escena y marcar la ventana de recarga perfecta en la muñeca.
- [x] Ajustar la zancada al desplazamiento real, flexionar las piernas al terminar la rodada y apoyar las botas al caer. Evitar que se vea el recorte del arma al apuntar arriba.
- [x] Probar en Chrome las seis armas, la rodada, la radio y la recarga desde cobertura con y sin movimiento reducido. Verificar el retroceso y el descenso por calor a 30, 60 y 120 Hz.
- [x] Medir el HTML portátil con lluvia, ráfagas y explosiones frente al Capitán y al Comandante en ambas cámaras. En esta PC, Chrome sin interfaz registró 120 cuadros/s en las cuatro pasadas breves con el lienzo de 1600 × 900.
- [x] Comprobar en ambas cámaras que la primera aparición de enemigos, la furia, el apoyo aéreo y el calor del arma dejan libre la mira en campaña, práctica, Balcón infinito y Desafío 32.

### Validación en dispositivos

- [ ] Validar en teléfono y con mando físicos, también con movimiento reducido. Jugar sesiones completas para comprobar la fluidez sostenida, la lectura de los impactos y el momento de la recarga perfecta.

**Rendimiento web.** Apuntar a 60 FPS en PC y 30 FPS estables en teléfonos de gama media. Medir con lluvia, ráfagas, explosiones y jefes en ambas vistas. Evaluar WebGL solo si las mediciones o una limitación gráfica concreta lo justifican. Mantener el HTML portátil, el juego sin conexión y los controles de teclado y mouse, mando y pantalla táctil.

## WebXR · Prototipo de navegador

- [x] Prototipo en Constitución: el juego se dibuja una vez por ojo y se ve por una tronera fija a la distancia del parapeto. Incluye cobertura al agacharse, tiro desde el control, tablero en la muñeca y ritmo adaptable.
- [ ] Probar en el Quest 2: si marea moverse con el stick y rodar, si los soldados se leen bien de perfil y cuántos cuadros se sostienen con lluvia y explosiones.
- [ ] Según lo que salga, sumar los otros seis niveles, menús dentro del casco y opción para zurdos. Si los soldados planos no alcanzan, evaluar una escena en WebGL con modelos.

## 1.9.4 · Línea de frente (web, cerrada)

- [x] Guardar al inicio de cada nivel y antes de los capitanes de Avenida de Mayo y Plaza de Mayo y del Comandante del Cabildo. Esperar a que caiga el grupo anterior y se resuelvan los ataques pendientes.
- [x] Leer el formato de 1.9.2 y 1.9.3 y actualizarlo al continuar. Probar la recarga de la página y dos derrotas seguidas en cada encuentro. Conservar dificultad, mejoras, puntos y bajas sin repetir premios.
- [x] Restaurar los enemigos pendientes, el estado de los sacos, las coberturas, los barriles y los objetos del escenario. Al reintentar, asegurar al menos el 60 % de vida, el cargador lleno y una granada más las de la mejora. Aislar la campaña de los otros modos.
- [x] Mostrar bajo el número de oleada el avance del despeje o el jefe que hay que vencer. Al despejar, dar el parte de resultados. Al caer, ofrecer reintentar desde el último punto. Probar la lectura en vista clásica, sin sonido y con movimiento reducido.
- [x] Verificar el cambio de versión con el HTML portátil en la misma ruta y un perfil temporal de Chrome. Se cerró el navegador con una partida de 1.9.3 en Avenida de Mayo, se continuó en 1.9.4 hasta el Capitán y se volvió a abrir. Se conservaron 46.614 puntos, 61 bajas, Manos en nivel 2 y dificultad Heroico.
**Validación pendiente con jugadores.** Evaluar el equilibrio del reintento y la lectura del objetivo en pantallas chicas antes de agregar las misiones especiales.

## 1.9.5 · Racha de fuego (web, cerrada)

Cerrada el 20/12/2026 y aprobada en el juego. La copia portátil de referencia es `dist/CABRAL-1.9.5.html` y el código queda en la etiqueta `v1.9.5` de `main`. Solo se corrigen errores que impidan seguir. Las validaciones con jugadores pendientes pasan a la 2.0.

### Primera tanda · Combos, tiros a la cabeza y sonido

| Bajas seguidas | Puntos | Racha |
|---|---|---|
| 2 | ×2 | Doble baja |
| 3 | ×3 | Triple baja |
| 5 | ×4 | Imparable |
| 8 | ×5 | Devastador |
| 12 | ×6 | Implacable |
| 15 | ×7 | Legendario |
| 20 | ×8 | Gloria eterna |

- [x] Mostrar en un lateral el multiplicador, las bajas y el tiempo restante. Destacar los hitos con color, sonido ascendente y percusión. Incluir la mejor racha en el cierre del nivel.
- [x] Marcar el tiro a la cabeza con una doble cruz carmesí y un golpe seco. En una baja, mostrar los puntos en dorado y contar las bajas de precisión consecutivas por separado.
- [x] Mantener la mira libre, el movimiento reducido y la lectura sin sonido en ambas cámaras. En WebXR llevar el contador a la muñeca.
- [x] Comparar puntajes con 1.9.4 y separar la carga del apoyo aéreo. Ocho bajas de 100 puntos, sin otros bonos, pasan de 1.700 a 2.600 puntos. La carga de apoyo sigue en 32,9 % sin mejoras en campaña.
- [x] Verificar el punto de control del Capitán de Plaza de Mayo al pasar del HTML 1.9.4 al 1.9.5. Al retomar se conservaron los puntos, bajas, mejoras y dificultad. Los guardados anteriores no registraban la mejor racha del nivel, que empieza a medirse al retomar.
- [x] Grabar y revisar una muestra con audio en Entrenamiento, en Constitución y Plaza del Congreso, con las dos cámaras.
- [ ] Evaluar la escala de puntos en partidas completas y revisar el ritmo de los efectos en video con jugadores antes de cerrar la versión.

### Segunda tanda · Bajas especiales y cámara lenta

- [x] Implementar Francotirador, Masacre, Devolución al remitente, Reflejos, Intocable y Héroe de la patria. Aprovechar las medallas existentes y evitar avisos duplicados.
- [x] Activar cámara lenta selectiva para tres bajas de precisión, última baja de la oleada a la cabeza, tiro decisivo contra un Pesado y golpe final al jefe. Sin zoom forzado y con la mira bajo control.
- [ ] Ajustar la frecuencia y la mezcla después de jugar. Los tutoriales siguen exclusivamente en Entrenamiento.

## 2.0 · La batalla de Buenos Aires

### Alpha · Último tren (cerrada)

Usar Constitución como nivel de referencia antes de extender el diseño. Conservar las tres oleadas y hacer que cada una cambie la prioridad del jugador.

1. **Recuperar los accesos.** Despejar las entradas al andén al terminar el parte de misión.
2. **Cubrir la evacuación.** Interceptar a quienes intentan cortar el paso. Mostrar cuánta gente falta por subir y avisar por radio qué acceso está en peligro.
3. **Proteger la partida.** Defender el tren hasta que cruce la estación. La bocina y una viñeta confirman la salida.

Validar con jugadores nuevos que entienden qué defender, reconocen las amenazas y saben por qué ganaron o perdieron. Probar la misión completa en ambas cámaras antes de producir las otras seis.

Aprobada en juego hasta `2.0.0-alpha.5.4`. Copia portátil de referencia en `dist/CABRAL-2.0.0-alpha.5.4.html`. Durante el combate no hay cuadros tutoriales ni mensajes que lo detengan.

| Etapa | Entrega | Estado |
|---|---|---|
| Alpha 1 | Motor de misiones, Constitución con el tren detenido y primera oleada | Hecha (`2.0.0-alpha.1`) |
| Alpha 2 | Evacuación, civiles, dos accesos y segunda oleada | Hecha (`2.0.0-alpha.2.1`, revisada tras jugarla) |
| Alpha 3 | Tren en movimiento, sabotajes, integridad y tercera oleada | Hecha (`2.0.0-alpha.3`) |
| Alpha 4 | Radio, sonido ferroviario, cierre en viñeta y recompensas | Hecha |
| Alpha 5 | Equilibrio, rendimiento, guardado y revisión integral | Hecha (`2.0.0-alpha.5`) |

#### Alpha 1 · Qué quedó

- [x] `src/misiones.js`: cada escenario registra su misión con funciones opcionales de nivel, oleada, paso, objetivo, progreso, condición de cierre, cierre, capas gráficas y guardado. Los niveles sin misión, Balcón infinito, Desafío 32 y la instrucción guiada siguen como antes.
- [x] `src/ultimoTren.js`: la misión de Constitución. La primera oleada muestra `DESPEJÁ LOS ACCESOS · 3/6` con una barra compacta bajo el número de oleada. Las oleadas 2 y 3 conservan el despeje clásico y ya tienen su comunicación de radio.
- [x] `src/ferrocarril.js`: locomotora diésel y cuatro coches detenidos tras los arcos, sobre un andén elevado. Ventanillas encendidas que se llenan a medida que sube la gente, puertas corredizas, faro, luz de cola, vapor y reflejos en el piso mojado. Se ve en la vista 2.5D y en la clásica.
- [x] `src/evacuacion.js`: siluetas de pasajeros con valijas, mochilas, bultos y chicos, más un guarda con farol. Salen de detrás de los pilares y suben por las puertas a la vista o siguen hacia los coches de atrás. No reciben balas.
- [x] Radio breve a la izquierda, lejos de la mira, sin pausar el combate. Parte de misión reescrito con su objetivo. En WebXR la muñeca muestra el objetivo de la misión.
- [x] El tren viejo que cruzaba en la primera oleada queda para la instrucción guiada. Entrenamiento juega la misión en cada oleada por separado. Se conserva el formato de guardado.
- [x] Pruebas: misión activa solo en Constitución, radio, barra, evacuación sin puntos, pausa, ambas cámaras y aislamiento de los otros modos. En esta PC, la misión suma unos 0,45 ms de dibujo por cuadro.

#### Alpha 2 · Qué quedó

- [x] `EVACUACIÓN · 64 %` con barra compacta. El embarque dura 40, 46 o 54 s según la dificultad con los dos accesos libres. Con uno cortado avanza a la mitad, con los dos se detiene y nunca retrocede.
- [x] Asaltantes: corren a pararse frente al arco oeste o este y lo cortan mientras sigan en pie. Avisan con el destello del arma antes de cada ráfaga corta. Si cae una granada cerca la esquivan y vuelven.
- [x] Cuatro escuadras finitas que llegan con el avance del embarque (0 %, 34 % y 66 %), con un granadero que va a cobertura. Quedan cinco defensores fijos. En total son 12 enemigos, sin refuerzos infinitos ni derrota inevitable: matar al asaltante libera el acceso.
- [x] Cartel sobre cada arco: celeste libre, ámbar amenazado y rojo cortado, con luz de emergencia. Sin parpadeo con movimiento reducido. El objetivo suma `· OESTE CORTADO`, y en WebXR el texto de la muñeca se achica hasta entrar.
- [x] La gente solo entra por los arcos abiertos y vuelve detrás del pilar cuando cortan su acceso. Las ventanillas se llenan con el avance. Al completar suben los últimos, se cierran las puertas y la radio pide limpiar la plaza.
- [x] La oleada termina con la evacuación completa y sin amenazas. Si se mata a todos antes, el embarque sigue hasta el final. Radio con prioridad: un aviso urgente corta al anterior si ya se leyó el comienzo.
- [x] Entrenamiento → Constitución → Oleada 2 juega la misma regla. Dos pruebas nuevas: sin responder, el avance se detiene sin bajar; matando a todos, la oleada espera al último pasajero.

#### Alpha 2.1 · Revisión después de jugarla

Al jugarla aparecieron tiempos muertos de hasta 20 s entre escuadras, pocos enemigos para lo que duraba la oleada y asaltantes que se mataban con facilidad parados frente a la puerta.

- [x] **Escuderos con pavés** (`src/paves.js`): el escudo frena de frente las balas que no pasan por encima, se abolla y se parte con unos 12 tiros de pistola. Agachados quedan cubiertos. Para tirar se asoman por encima con aviso del destello y dejan la cabeza expuesta cerca de un segundo. Una granada cercana les arranca el pavés. La munición perforante lo atraviesa como a una cobertura. Las chispas de los impactos usan el arte de Nano Banana.
- [x] **Sin tiempos muertos:** la escuadra siguiente sale 1,2 s después de que cae la anterior, con al menos 3 s entre llamadas. Si la anterior sigue plantada, a los 13 s llega otra por el acceso libre: sin respuesta, el embarque se detiene en vez de completarse solo. Como mucho hay cuatro escuderos en pie y no llegan más después del último pasajero.
- [x] Los escuderos no le quitan lugar a la oleada regular, que conserva sus ocho enemigos. En simulación, con 3 a 6 s de reacción, la oleada dura de 63 a 72 s, con 22 a 24 bajas y nunca más de 1,6 s sin enemigos en pie.
- [x] La radio explica una sola vez cómo bajarlos. Los hitos que cierran la oleada cortan el mensaje anterior.
- [x] **Arte de Nano Banana integrado** (`herramientas/procesar_nano.py` recorta, separa cuadros y pasa a WebP): locomotora y coches con puertas corredizas, pasajeros reales en las ventanillas, cinco tipos de pasajero con caminata de cuatro cuadros, guarda con farol y seña, humo del escape y chispas. El HTML portátil pasó de 10,7 a 11,0 MB.
- [x] Nueva prueba del pavés: frena de frente, la cabeza asomada se puede bajar y la onda de una granada se lo arranca.
- [x] El pavés usa `paves_legion.png` de Nano Banana. Su ancho sale de la proporción del arte (0,70 m).
- [x] Caminata sin saltos: los cuatro cuadros generados no forman un ciclo (son casi la misma zancada). Se usa el torso del arte y las piernas se dibujan en código, con muslo, canilla, rodilla que se dobla en el vuelo, zapatos y el cuerpo que baja al pisar. El ciclo se ajusta a la velocidad para que el pie no patine. La madre y su hijo dan pasos de distinto largo. El guarda camina igual y usa el cuadro del arte solo para la seña con el farol.

#### Alpha 3 · Qué quedó

- [x] `PROTEGÉ EL TREN · 78 %` con la barra de avance y, debajo, la barra **TREN** con la integridad, aparte de la vida de Cabral. Se pone roja y titila bajo el 35 %, salvo con movimiento reducido.
- [x] Partida: puertas cerradas, coches llenos y el guarda que levanta el farol. A los 1,6 s suena la bocina y la formación arranca despacio y acelera. Golpe de las ruedas en cada junta, chispas bajo el andén y más humo. El avance del tren es el porcentaje de la misión: unos 55 s sin sabotajes.
- [x] Saboteadores: corren a un arco con el tren detrás, se arrodillan y ponen una carga. Se anuncian por radio y con el cartel **SABOTAJE** sobre el arco. Con la carga puesta, el cartel pasa a **CARGA** con su avance, hay un reloj sobre la cabeza, una luz roja que titila y un pitido cada vez más rápido. Matarlo la desactiva. Si explota con el tren detrás baja la integridad, la formación frena y queda humeando. Si el tren ya pasó, explota en la vía vacía.
- [x] Desde la segunda ola, un escudero se planta delante del saboteador y lo tapa con el pavés: hay que partir el escudo, tirar una granada o esperar a que se asome. Al 72 % llega el último ataque coordinado, con dos cargas a la vez y un granadero.
- [x] Dificultad: la carga tarda 6,2, 5 o 4,2 s y baja 20, 25 o 34 % de integridad en Recluta, Soldado y Heroico. Trabajan a la vez uno, dos y dos saboteadores. Los disparos de Cabral nunca dañan el tren.
- [x] Victoria cuando la cola pasa el pilar derecho: la Legión se repliega por los costados sin contar como bajas y la radio dice «El tren salió, Cabral. Lo conseguimos». Derrota si cae Cabral o si el tren queda destruido (**EL TREN NO SALIÓ**).
- [x] Punto de control al comenzar la tercera oleada, con el formato de guardado v2 ampliado. **REINTENTAR · PARTIDA DEL TREN** vuelve al tren detenido con el puntaje, las mejoras y los daños del escenario de ese momento. Los controles de los jefes siguen igual.
- [x] Saboteadores y escuderos eligen un lugar frente a su arco que se vea desde la barricada. Antes, el arco derecho quedaba tapado por los tambores. Los carteles subieron para no quedar bajo la mira.
- [x] En WebXR la muñeca suma `TREN 75%` al objetivo. Dos pruebas nuevas: la partida ganada o perdida y el punto de control tras recargar la página.

#### Alpha 3.1 · Revisión después de jugarla

- [x] **Pavés:** aguanta 14 de daño (unos ocho tiros de pistola). Cada impacto suena distinto, marca un anillo plateado en la mira y deja una abolladura. Una barra sobre el escudo muestra lo que le queda. Las grietas aparecen a los dos tercios y al tercio, cuando también se enciende el borde rojo. Al partirse vuelan las dos mitades y sube «PAVÉS ROTO».
- [x] **Escudero vivo:** se corre de a pasos cortos detrás del escudo, como mucho 35 cm para no tapar a su compañero. Se asoma por arriba o por un costado, con medio cuerpo afuera, y castigarlo lo hace esconderse más tiempo. Sin escudo trastabilla y corre a la cobertura libre más cercana, o se tira al piso a tirar. En la segunda oleada eso libera el acceso.
- [x] **Zapador** en lugar del saboteador: ojos naranja, una bomba con dinamita y luz roja en las manos, un ícono de bomba sobre la cabeza y el nombre al aparecer. Corre en zigzag, se arrodilla a cebarla con reloj, chispas y pitido propio, y la tira contra la reja. Matarlo apaga la bomba. Pegarle a la bomba la hace estallar en sus manos y se lleva a los de al lado. La escolta se corre medio metro para no tapar la bomba entera.
- [x] Los puntos frente a los arcos se eligen con el borde real de cada cobertura, también antes del primer cuadro dibujado.

#### Alpha 4 · Qué quedó

- [x] **Viñeta de cierre** `ÚLTIMO TREN · MISIÓN CUMPLIDA`: página de historieta con la estación de fondo, el tren que se aleja con humo, «¡TUUUUT!», trama de puntos y el recuadro «El tren salió, Cabral. Lo conseguimos. Ahora vamos por la avenida.». Resultados con conteo: evacuación, integridad, bajas, precisión y mejor racha del nivel, más la bonificación por el tren (1500 + 3000 × integridad, por la dificultad). Dura 6,2 s, congela la simulación, oculta el HUD y se saltea con Enter, Espacio, clic o el mando. Después viene el premio de arma y el Obelisco.
- [x] **Sonido:** altavoces de la estación cada 20 a 28 s durante el embarque, murmullo de la gente que crece con el andén lleno y se calla en los menús, puertas que se cierran, frenos neumáticos al arrancar y con cada carga, golpe de ruedas, percusión de guerra que se acelera con la salida, pitido propio de la bomba, bomba apagada y bocina a lo lejos en la viñeta. Todo es sintetizado, sin archivos, y pasa por el volumen de efectos.
- [x] **Radio con voces:** CENTRAL (celeste), GUARDA y MAQUINISTA (ámbar) y LEGIÓN · INTERCEPTADA (roja, en cursiva). Las cinemáticas de misión cortan la radio.

#### Alpha 5 · Qué quedó

- [x] **Equilibrio:** con un bot que responde en 2 a 2,5 s, la segunda oleada dura 47 a 57 s y la tercera unos 70 s en las tres dificultades, con el tren entero y 28 a 32 bajas por oleada. El mismo bot sin cubrirse pierde igual en la 9 de Julio, que no tiene misión: las oleadas nuevas no son más castigadoras.
- [x] **Rendimiento:** el brillo de las ventanillas se suma una vez por coche y solo humean las tres últimas cargas. El andén de la misión cuesta 0,13 a 0,27 ms de dibujo por cuadro en esta PC. El juego completo, unos 0,6 ms más que sin misión.
- [x] **Guardado:** el control de la partida también guarda desde dónde se cuentan bajas, tiros y aciertos del nivel, para que los resultados de la viñeta sean correctos al retomar. Los valores se validan y se acotan al cargar. La bonificación se suma una sola vez y el reintento vuelve al puntaje del control.
- [x] **Entrenamiento:** Constitución dice ÚLTIMO TREN y cada oleada lleva su nombre: recuperar los accesos, cubrir la evacuación y proteger la partida.
- [x] **Pruebas estables:** se corrigieron dos intermitencias. En una, un escudero detrás de una barrera de la plaza tapaba el tiro. En la otra, el camión aliado lo atropellaba. Las ocho pruebas de la misión pasan 30 veces seguidas en la misma página.

#### Lo que sigue

- [x] Refuerzos comunes en las oleadas 2 y 3: si entre vivos y por entrar quedan menos de tres soldados sin tarea de misión, llega uno más (30 % granadero) cada 1,2 a 2,2 s, hasta completar el objetivo. En simulación nunca pasan más de 0,2 s sin soldados comunes, con unas 47 bajas en la oleada 2 y 49 en la 3. Antes, la cola regular se agotaba y quedaban solo los escuderos al fondo.

- [x] La viñeta usa la placa de Nano Banana (Cabral mira salir al último tren), con acercamiento lento, humo y faroles de cola que laten. El texto pasó a la derecha para no tapar a Cabral. La bomba del zapador también es arte de Nano Banana. El arte nuevo se pide siempre primero a Nano Banana 3.

- [ ] Jugar Constitución completa con jugadores nuevos, en las dos cámaras, con mando y en teléfono. Medir si se entiende qué defender y por qué se ganó o se perdió.
- [x] Con Constitución aprobada, pasar a la Beta: misiones propias para los otros seis niveles con el mismo motor.

### Beta · Buenos Aires bajo asedio

Cada entrega conserva tres oleadas y una viñeta de cierre salteable. El objetivo debe entenderse en ambas cámaras, con vista clásica y sin audio. Mantener el guardado, las rachas, la práctica por oleada y las alertas de peligro. Los consejos largos quedan en Entrenamiento. Al terminar cada nivel, jugarlo y ajustar antes de desarrollar el siguiente.

#### El equipo de Cabral

| Personaje | Función en Kilómetro cero | Continuidad propuesta |
|---|---|---|
| Teniente Vera Ríos | Coordina el cruce desde Central. | Sigue el asedio al Congreso, pierde contacto en el apagón y dirige la última operación. |
| Cabo Bruno Acosta | Observa las fachadas y ubica a los tiradores. | Detecta las partes vulnerables del blindado y rastrea a los observadores de mortero. |
| Sargento Inés Sosa | Espera la señal para cruzar con el convoy aliado. | Alerta sobre el convoy enemigo. Regresa al frente de los refuerzos en Plaza de Mayo. |

Mostrar el nombre, el retrato y una comunicación breve cuando aporte información útil. Diferenciar a cada uno por cómo habla y por su tarea. Durante el apagón se pierde la radio. Recuperar el enlace con Ríos confirma que volvió la energía.

#### Beta 1 · Kilómetro cero (9 de Julio, cerrada)

Copia portátil de referencia en `dist/CABRAL-2.0.0-beta.1.html`.

- [x] **Cruzar la avenida.** Despejar la calle y detectar los primeros dos tiradores. Las persianas y el destello delatan su posición. El láser se pone blanco al fijar el tiro.
- [x] **Cacería de francotiradores.** Abatir a ocho tiradores que cambian de ventana y despejar la infantería. Acosta marca el sector. El Demoledor y las patrullas obligan a seguir mirando la calle.
- [x] **Los ojos de la Legión.** El Vigía se repliega, usa señuelos ámbar y puede romper los sacos. Tras disparar queda expuesto. Punto de control al empezar la oleada.
- [x] **Avenida libre.** Viñeta con el Obelisco iluminado, cruce del convoy de Sosa, resultados y bonificación. Enlazar con Avenida de Mayo.
- [x] Reemplazar los tiradores de las ventanas por ilustraciones de Nano Banana Pro, ajustar el reflejo de cada mira y mantener el diálogo de Sosa dentro de la viñeta.
- [ ] Revisar tiempos de puntería y visibilidad detrás de las señales con pantalla táctil y mando físicos.

#### Beta 2 · Luces en la avenida (Avenida de Mayo, cerrada)

Copia portátil de referencia en `dist/CABRAL-2.0.0-beta.2.html`.

- [x] **Cortar el paso.** Frenar dos transportes antes de que desembarquen tropas. Una rueda perforada detiene el avance. La rejilla naranja del motor permite inutilizar el vehículo.
- [x] **Columna blindada.** Interceptar cuatro blindados con franjas rojas. Romper el motor o combinar rueda y torreta. Cada uno se comporta distinto: patrulla, trae tropa, persigue a Sosa y tira humo.
- [x] **El Capitán.** Destruir el motor y la torreta del vehículo de mando, despejar la escolta y enfrentar al Capitán a pie. Guardar al entrar en la oleada y antes del duelo. Mantener los controles anteriores al blindado.
- [x] **Paso libre.** Viñeta salteable con la cúpula del Congreso, parte de Ríos y bonificación por desembarcos evitados y torretas anuladas.
- [x] Generar los tres vehículos y el cierre con Nano Banana Pro. Empaquetar el arte en WebP para jugar sin conexión. Los prompts están en `arte/nano-banana/LUCES-EN-LA-AVENIDA.md`.
- [x] Verificar en Chrome los desembarcos, el cruce aliado, los puntos de control y la viñeta salteable. La simulación de las 21 oleadas llegó al final de la campaña.
- [ ] Ajustar el tiempo para evitar el desembarco, la exposición de las ruedas detrás de las coberturas y el aviso previo a las ráfagas tras jugar en ambas cámaras, con mando y en teléfono.
- [x] Aumentar la resistencia de cada pieza, anticipar el tiro de los blindados y dar fuego de cabina al transporte. La última bala de la ráfaga del Capitán rompe el parapeto.
- [x] Sustituir el fundido por una segunda explosión y carrocerías calcinadas de Nano Banana. Conservarlas en la avenida al reintentar desde un control.

#### Beta 3 · Bajo la cúpula (Plaza del Congreso, cerrada)

Copia portátil de referencia en `dist/CABRAL-2.0.0-beta.3.html`. La defensa rehecha está en la Beta 4.

- [x] **Fuego sobre el Congreso.** Defender el edificio de fusileros, lanzacohetes y portadores de bombas que atacan de espaldas al jugador. Reemplaza a los puestos aliados, que se mezclaban con los enemigos.
- [x] **Fuego de mortero.** Abatir a los cuatro observadores de las ventanas. Llevan una flecha, y una mira con su nombre cuando son lo único que falta. El primer impacto deja bloques de piedra que permiten protegerse de los siguientes al agacharse sin disparar.
- [x] **Última defensa.** Resistir el asalto y tres grupos de refuerzos, y frenar las bombas que van a la puerta. La misión se pierde si el Congreso llega a cero. Conservar la integridad y los boquetes al reintentar desde el punto de control.
- [x] **Brecha abierta.** Derrumbe sobre el acceso y viñeta salteable con los resultados de la defensa. Entrada al Salón del Congreso.
- [x] Generar aliados, observadores, escombros, entrada destruida y viñeta de cierre con Nano Banana Pro. Prompts en `arte/nano-banana/BAJO-LA-CUPULA.md`.
- [x] Probar en Chrome la defensa, la derrota, los morteros, el reintento y la campaña de siete niveles.
- [x] Rehacer los puestos y las torretas tras jugar la Beta 3. Todo lo que dispara apunta a su blanco y todo lo que está en escena apoya en algo. Prompts en `arte/nano-banana/DEFENSA-Y-TORRETAS.md`.
- [x] Llevar tiradores y observadores a las ventanas pintadas, animar el giro de la torreta cada 6° y sumar al jefe de carro. Regla para los próximos niveles: nada en altura fuera de la arquitectura del fondo.
- [ ] Revisar con jugadores cuánto resiste el Congreso y el aviso de los morteros en teléfono y mando.

#### Beta 4 · Pasos perdidos (Salón del Congreso, cerrada)

Copia portátil de referencia en `dist/CABRAL-2.0.0-beta.4.html`.

- [x] **El vestíbulo.** Despejar el salón sin apoyo aéreo mientras fallan las luces.
- [x] **Apagón.** Combatir con linterna, fogonazos y luces de emergencia.
- [x] **Restablecer la luz.** Cubrir a la técnica mientras repara tres circuitos, con refuerzos y punto de control. La misión se pierde si la alcanzan cuatro tiros.
- [x] **Señal recuperada.** Vuelve la radio de Ríos y cierra una viñeta salteable. Enlazar con Plaza de Mayo.
- [x] Generar la técnica, el gabinete y la viñeta con Nano Banana Pro. Prompts en `arte/nano-banana/PASOS-PERDIDOS.md`.
- [ ] Jugar las tres oleadas y ajustar la oscuridad del apagón, el tiempo para proteger a la técnica y la lectura en teléfono y mando.

#### Beta 5 · La plaza de todos (Plaza de Mayo, cerrada)

Copia portátil de referencia en `dist/CABRAL-2.0.0-beta.5.html`.

- [x] **Rodeados.** Seis tiradores en las ventanas pintadas de la Casa Rosada y tres grupos por los costados.
- [x] **Las balizas.** Encender a tiros tres balizas, sostener la señal y frenar a los zapadores. Reemplaza a la antena, para que lo que se defiende sea parte de la acción.
- [x] **El helicóptero.** Derribarlo, vencer al segundo Capitán y aguantar hasta que llega Sosa. Puntos de control al comenzar la oleada y antes del duelo.
- [x] **Llegaron.** Aviación, columna blindada y viñeta salteable. Enlazar con el Cabildo.
- [x] Pintar el helicóptero con Nano Banana Pro sobre una guía 3D de nueve ángulos. Prompts en `arte/nano-banana/LA-PLAZA-DE-TODOS.md`.
- [ ] Jugar las tres oleadas y ajustar la vida del helicóptero, el tiempo del faro y la frecuencia de los zapadores en ambas cámaras, teléfono y mando.

#### Beta 6 · El último balcón (Balcón del Cabildo, jugable)

Con la Beta 6, los siete niveles de la campaña tienen misión propia.

- [x] **Bajo los reflectores.** Los dos reflectores de la plaza suben el haz hasta el balcón. Si iluminan a Cabral descubierto, lo marcan: la guardia de élite tira desde las ventanas pintadas de la Rosada con mira rápida y los tiros pegan más. El vidrio blindado aguanta dos impactos.
- [x] **La bandera.** La última guardia sale al pie de los dos mástiles de la fachada para arriar las banderas. Si arrían las dos, la misión se pierde. Al final Ríos se despide por radio. Reemplaza a «superar a la última guardia» para que lo que se defiende sea parte del decorado.
- [x] **El último balcón.** El duelo con el Comandante cambia el balcón en cada fase: vuelven los reflectores, se prenden fuego las columnas y la derecha se parte con un derrumbe. Al caer el Comandante no entran más refuerzos y, con el balcón despejado, amanece. Viñeta «Amanecer» y final de campaña.
- [x] Pintar con Nano Banana Pro los mástiles sin bandera, el guardia que arría y la viñeta. El balcón partido se rechazó tres veces porque agregaba columnas: el cráter pintado se monta sobre las columnas originales. Prompts en `arte/nano-banana/EL-ULTIMO-BALCON.md`.
- [ ] Jugar las tres oleadas y ajustar la frecuencia del haz, el tiempo para arriar cada bandera y la vida del Comandante con el balcón en llamas, en ambas cámaras, teléfono y mando.

#### Beta 7 · Siete jefes (cerrada)

- [x] **Un jefe por nivel.** Sistema común de entrada, barra, fases y remate en `src/jefes.js`. Tres jefes nuevos (El Dinamitero, El Órgano y La Sombra) y cuatro rehechos sobre lo que había (El Vigía, El Yunque, El Carancho y El Comandante).
- [x] **Objetivos a la vista.** Cartel con nombre y objetivo al empezar cada oleada, indicador más grande y sello en cada hito. Nada de eso detiene el combate.
- [x] **Cierre de nivel.** Respiro antes de la placa, tiempo para el botín y paso directo al arma ganada. Festejo de Cabral con la bandera al vencer al Comandante (`src/festejo.js`).
- [x] **Lectura bajo fuego.** Daño en los bordes, menos sangre sobre el lente y aviso de derrumbe con el centro libre.
- [x] Medir con un bot que dispara sin cubrirse: cada jefe de misión dura entre 11 y 25 segundos y las oleadas de jefe terminan. En esta PC, la escena más cargada (El Órgano con lluvia, ráfagas y explosiones) no baja de 90 cuadros/s.
- [x] Jugar los siete jefes de corrido. Aprobados el 23/12/2026.
- [ ] Repetirlos con teléfono y mando.

**Secuencia por nivel.** Primero escenario y mecánica principal, después segunda oleada y enemigos especializados, luego tercera oleada y guardado. Por último, arte, radio, sonido, viñeta y equilibrio. Guardar antes de los grandes encuentros y conservar cada entrega jugable.

- [x] Fuego de cobertura entre soldados, órdenes de los capitanes y reacciones a las bajas del grupo, anunciadas con gritos (`src/escuadra.js`).
- [x] Separar las tres dificultades y medirlas en las 21 oleadas con un bot (`herramientas/dificultad.mjs`).
- [ ] Volver a jugar Recluta y Heroico completos con los valores nuevos.

### Cierre de 2.0 · Campaña completa (2.0.0)

- [x] Mapa animado de Buenos Aires con la ruta y los sectores recuperados (`src/mapa.js`). Extender la gráfica de los jefes a los partes de radio, el equipo de Ríos, Acosta y Sosa, comunicaciones interceptadas y viñetas entre niveles.
- [x] Música dinámica según la presión del combate, la entrada del jefe y el avance del objetivo. Apagada por defecto, como el resto de la música en combate. Respetar las opciones de música y permitir saltear cada escena.
- [x] Epílogo (`src/epilogo.js`) al amanecer sobre el río, plaza en silencio, bandera en pie y arreglo orquestal de la Marcha de San Lorenzo. Cerrar con viñetas y créditos.
- [x] Elegir la mejora entre todas, en un tablero compacto por temas.
- [ ] Validar en teléfono, mando y Quest 2 físicos. Es lo único de la 2.0 que no se pudo comprobar en esta PC.

## 2.1 · Gloria eterna

Explorar armas a elección, equipo secundario y especializaciones que cambien la forma de jugar sin obligar a abandonar el arma favorita.

| Especialización | Estilo | Habilidad a probar |
|---|---|---|
| Granadero | Control de grupos | Granada de fragmentación múltiple |
| Tirador | Precisión | Concentración con ralentización temporal |
| Artillero | Fuego sostenido | Munición reforzada y enfriamiento acelerado |
| Comando | Movilidad | Rodada ofensiva y recarga en movimiento |

- [ ] Probar sinergias entre tarjetas, habilidades y armas. Por ejemplo, combinar precisión y recarga para recuperar munición al encadenar disparos a la cabeza.

## 2.2 · Condecoraciones

- [ ] Calificar cada sector de S a D, explicar la nota y registrar estadísticas históricas, récords por arma y especialización, grados persistentes y medallas ilustradas.
- [ ] Probar desbloqueos cosméticos y variantes de equipo.
- [ ] Generar una tarjeta de resultados en PNG que se pueda descargar sin conexión.

## 2.3 · Guerra sin fin

1. Jefes consecutivos con los encuentros de la campaña.
2. Supervivencia con modificadores a partir de Balcón infinito.
3. Desafío diario con semilla y condiciones comunes, reproducible sin conexión.
4. Contrarreloj por sector o campaña completa.
5. Enemigos de élite con comportamientos propios.

## Ideas pendientes de decisión

Eventos entre misiones, rutas alternativas, cooperativo local y tabla de posiciones en línea. Antes de sumar servicios externos, resolver cómo preservar el modo sin conexión. Las versiones futuras son propuestas de diseño, sin fecha comprometida.
