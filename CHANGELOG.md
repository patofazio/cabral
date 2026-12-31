# Cambios

## 2.1.0 · Ranking

- **Ranking en línea**, separado por modo y dificultad. El juego pide un nombre antes de la primera partida; también se puede jugar sin nombre.
- **Registro de jugadores**: quién entró, cuándo y qué puntajes hizo, en una página privada con clave. Los pasos para conectarlo están en `servidor/PASOS.md`.
- Sin conexión el juego sigue igual y el puntaje se manda la próxima vez. Cada jugador puede cambiar su nombre o borrar sus datos.
- **Google Analytics opcional**, solo con permiso de quien juega y sin mandarle el nombre.
- Mientras `src/servicios.js` esté vacío, o si el juego se abre con doble clic, no se conecta a nada.

## 2.0.1

- Ningún enemigo te tira desde donde no lo podés ver. Los que se quedaban sin cobertura fuera de la pantalla se arrodillaban ahí y disparaban sin parar; ahora entran caminando. En primera persona, los que quedan afuera al correrte a un costado cortan el ataque y cambian de lugar.
- Al elegir cobertura, los enemigos prefieren las que están a la vista.

## 2.0.0 · La batalla de Buenos Aires

- **Las tres dificultades se separan de verdad.** Antes cambiaban el daño, la velocidad para apuntar y cuántos te tiran a la vez. Ahora también cambian la puntería, el aguante, cuántos enemigos hay en pie, cuánto descansan, la vida que recuperás y el daño a lo que protegés. En la medición con un bot, Recluta saca entre un 10 y un 50 % de lo que saca Soldado según el nivel. Soldado casi no se movió.
- La portada explica cada dificultad en una línea. Con una campaña empezada, la opción de bajarla un paso aparece recién después de perder más de tres veces en el mismo nivel.
- **Las mejoras se eligen entre todas.** Un tablero compacto muestra las diecisiete en tres columnas, con lo que suma cada una y los niveles que ya ganaste. Se usa con clic, flechas y Enter, mando o dos toques.
- **La Legión pelea en grupo.** Un soldado cubre al que avanza; el Capitán ordena fuego, granadas o avance sin repetir la misma orden seguida; y si caen tres casi juntos, los demás se agachan y te dan un respiro. Cada maniobra se anuncia con un grito en un globito.
- **Plano de Buenos Aires** en el parte de cada nivel: la marcha de Cabral, los sectores recuperados y los que siguen tomados, con las calles y distancias reales.
- **Música de combate propia**, en re menor, que suma instrumentos según la presión y cita la Marcha de San Lorenzo. Se activa en Opciones, «Música durante el combate».
- **Epílogo y créditos** después del festejo: una página de historieta con lo que pasó con cada uno y los créditos sobre el amanecer, con la marcha en versión lenta. Cada escena se saltea.
- La campaña guardada se borra recién al terminar los créditos.
- Nueva herramienta `herramientas/dificultad.mjs` para comparar las dificultades, y ocho pruebas nuevas.

## 2.0.0-beta.7 · Siete jefes

- Cinco mejoras nuevas, con las que ya son diecisiete:
  - **Piernas de granadero:** caminás y corrés un 15, 25 o 35 % más rápido.
  - **Rodada extra:** suma una casilla de RODAR por nivel. Tiene dos niveles, hasta cinco rodadas.
  - **Recarga rodando:** cada rodada repone el 15, 25 o 35 % del cargador. Si lo llena, corta la recarga en curso.
  - **Paso de trinchera:** a cubierto te movés al 50, 65 u 80 % de la velocidad. Sin la mejora es el 35 %.
  - **Segundo aliento:** un golpe mortal te deja en pie con 25, 40 o 55 de vida y un instante sin recibir daño. Sirve una vez por nivel, o cada tres oleadas en los modos sin fin. Un corazón junto a la vida muestra si está disponible.
- Con el cargador vacío, el primer disparo solo hace clic y el siguiente recarga igual que la R, con mouse, mando, pantalla táctil y visor. También sirve para la recarga perfecta. Mantener apretado el disparo no recarga solo.
- Las partidas guardadas siguen sirviendo. El Desafío arranca con las mismas mejoras de antes y las nuevas se ganan jugando, para que los récords se puedan comparar.
- Cada nivel cierra con un jefe propio. Todos comparten entrada con cámara y nombre, barra grande, aviso al cambiar de fase y un remate con cámara lenta y sello. La entrada se puede saltear.
- **El Dinamitero** (Constitución, nuevo) entra con el tren a medio salir y va de arco en arco con cargas más rápidas. Si le pegás a la bomba, le explota encima y queda aturdido. Si el tren se le escapa, va por Cabral.
- **El Vigía** (9 de Julio) tiene más del doble de vida y tres tácticas: un señuelo y un tiro, dos señuelos y dos tiros seguidos, y cambio rápido de ventana. Al caer, se desploma desde la ventana.
- **El Yunque** (Avenida de Mayo) es el blindado de mando, ahora con presentación y barra. Después llega el Capitán.
- Los modos de juego pasan a llamarse Campaña, Modo infinito y Desafío. Debajo del nombre, la portada explica de qué se trata cada uno, también cuando ya hay un récord.
- Al vencer al Comandante, Cabral festeja: baja el arma, saca un asta de la mochila y alza la bandera argentina frente a la Rosada mientras amanece, con la marcha, aviones, papelitos y fuegos. La pantalla final queda sobre la ilustración del amanecer.
- La placa de cada nivel ya no corta el juego. Después del último tiro hay un respiro, y el tiempo para levantar el botín pasó de 6 a 9 segundos, no corre mientras le estás tirando y se ve en el objetivo. Enter lo saltea. En el último nivel también se puede levantar.
- Un clic al venir disparando ya no se lleva puesta la placa.
- De la placa se pasa derecho al arma ganada, sin volver a ver la partida.
- Los cuatro blindados de Avenida de Mayo ya no se comportan igual. El primero patrulla; el segundo trae tropa, y una rueda pinchada a tiempo evita que baje; el tercero persigue a Sosa; el último tira humo a media vida y se corre de lugar.
- Sosa cruza en el mismo sentido que el blindado que la persigue. La barra SOSA muestra lo que aguanta. Si le pegás al perseguidor, deja de tirarle y va por vos. Cruzar sin daño suma puntos y sale en la viñeta de cierre.
- Un blindado sin torreta ya no queda parado: la tripulación salta y el vehículo se incendia solo. Los camiones vacíos y sin conductor también. El Yunque sin torreta va y viene, tira por las troneras y suelta granadas. Romper la torreta alcanza para frenar un blindado, y ahora aguanta más.
- Mientras queden vehículos en la avenida, sigue llegando infantería de a pocos.
- Si insistís contra la chapa, una flecha marca la rejilla del motor.
- Los observadores de Plaza del Congreso llevan una flecha sobre la ventana. Al empezar la oleada, y cuando son lo único que falta, una mira grande con su nombre los señala, Acosta avisa por radio y el objetivo dice a dónde tirar. Lo mismo con los tiradores del Obelisco y de Plaza de Mayo cuando no queda nadie más.
- El equipo que habla por la radio tiene retratos realistas de Nano Banana: Ríos, Acosta, Sosa, la técnica, el guarda y el maquinista. La Legión muestra al jefe que está peleando. La tarjeta es más grande, con el nombre, el rol y barras de señal.
- Cada mensaje entra con un golpe de estática y una voz lejana del lado de la tarjeta, distinta para cada uno, y cierra con una cola corta. La señal interceptada de la Legión suena más grave, con un silbido.
- Los jefes que asoman por la escotilla de los blindados de Avenida de Mayo son más duros. Al perder un tramo de vida se meten heridos y vuelven a salir después de la próxima ráfaga: hacen falta dos asomadas para los comunes y tres para el del Yunque. Los tiros a la cabeza les hacen el doble de daño, ya no el triple, y una barra muestra cuánto les queda. La granada por la escotilla sigue arrancando la torreta.
- **El Órgano** (Plaza del Congreso, nuevo) es un camión lanzacohetes que bombardea el edificio. Mientras carga la salva, los tubos se ponen al rojo: si los castigás lo suficiente, se traba y queda abierto. Desde la segunda fase también le tira a Cabral, y en la tercera cambia de lugar.
- **La Sombra** (Salón del Congreso, nueva) corta la línea en el último circuito. Es casi invisible: la delatan los ojos verdes y el láser. Le apunta por turnos a la técnica y a Cabral. Un par de aciertos mientras apunta la dejan a la vista. Mientras está, no hay derrumbes.
- **El Carancho** (Plaza de Mayo) es el helicóptero, con presentación, barra grande y fases. En la última encadena dos ataques antes de quedar expuesto.
- **El Comandante** se sobrecarga antes de explotar.
- Cada oleada empieza con un cartel que dice su nombre y el objetivo en una línea, sin frenar el combate. El objetivo de arriba es más grande y tiene fondo. Un sello marca los hitos cumplidos: observadores, balizas, circuitos, blindados, reflectores.
- Se ve mejor cuando te pegan: el rojo queda en los bordes, la sangre tapa menos y dura menos, y el aviso de derrumbe deja libre el centro.
- Arte generado con Nano Banana 3: camión lanzacohetes en tres estados y retratos de los jefes. Prompts en `arte/nano-banana/`.
- Seis pruebas nuevas: los siete jefes de punta a punta, las reglas del Dinamitero, el Vigía, el Órgano y la Sombra, y los carteles.

## 2.0.0-beta.6 · El último balcón

- El Balcón del Cabildo tiene tres oleadas propias en campaña y Entrenamiento. Con esta Beta, los siete niveles tienen misión.
- En la primera, los dos reflectores de la plaza suben el haz hasta el balcón y siguen a Cabral con retraso. Si lo iluminan descubierto, queda marcado: se blanquea la vista, la guardia de élite apunta en un segundo desde las ventanas pintadas de la Casa Rosada y los tiros pegan más. El vidrio blindado aguanta dos impactos antes de romperse.
- En la segunda, la última guardia sale al pie de los dos mástiles de la fachada a arriar las banderas, que bajan por el mástil mientras tiran de la driza. Al guardia que arría se lo ve recortado contra la fachada, con la driza encendida hasta la bandera y la marca ARRÍA en la vereda, que muestra cuánto le falta. Si llegan abajo, se iza el estandarte de la Legión; si arrían las dos, la misión se pierde. La barra BANDERAS muestra lo que queda. Al final Ríos se despide por radio.
- La tercera es el duelo con el Comandante, y cada fase cambia el balcón: en la segunda vuelven los reflectores, en la tercera se prenden fuego las columnas y en la cuarta la columna derecha se parte con un derrumbe sobre los sacos. Al caer el Comandante no entran más refuerzos y, con el balcón despejado, amanece. Viñeta «Amanecer» y final de campaña.
- Las banderas de la fachada ahora flamean: los mástiles pintados se limpian con parches de la misma ilustración y la tela se anima en el juego.
- Arte generado con Nano Banana Pro: mástiles sin bandera, guardia que arría, cráter de la columna y viñeta.
- El cierre de cada nivel espera de verdad: la placa final no sale mientras quede algún enemigo o algo pendiente. Con la plaza despejada hay hasta seis segundos para juntar lo que quedó en el piso (se termina antes si no queda nada), y recién ahí van la placa final y el arma desbloqueada, una atrás de la otra, sin volver al juego en el medio.
- Constitución: la placa del último tren ya no se adelanta cuando sale el tren; espera, como los demás niveles, a que se vayan o caigan los que quedan. El humo de la placa sale de la chimenea de la locomotora, siguiendo la columna pintada.
- La Beta 5 queda cerrada.

## 2.0.0-beta.5 · La plaza de todos

- Plaza de Mayo tiene tres oleadas propias en campaña y Entrenamiento. En la primera hay seis tiradores en las ventanas pintadas de la Casa Rosada y tres grupos que entran por los costados, anunciados por radio.
- En la segunda hay que encender tres balizas con un tiro en el botón rojo. Cada una levanta un haz de luz y suma señal para guiar a Sosa. Los zapadores corren a volarlas: si explota una, a los pocos segundos se puede volver a encender.
- La tercera trae el helicóptero del segundo Capitán. El faro persigue a Cabral y, si lo fija, dispara una ráfaga; rodar lo despega. También tira cohetes que rompen los sacos y hace pasadas rasantes. Después de atacar, los motores quedan al rojo y reciben más daño. Romperle el faro lo deja tirando a ciegas.
- El helicóptero cae girando y queda en llamas en la plaza. Sigue el duelo con el Capitán y veinte segundos de aguante hasta que llegan los aviones y la columna de Sosa. Viñeta de cierre «Llegaron».
- La campaña guarda al llegar el helicóptero y antes del Capitán. Los controles anteriores del Capitán siguen sirviendo.
- Arte generado con Nano Banana Pro: helicóptero en nueve vistas sobre guía 3D, restos, balizas y viñeta.

## 2.0.0-beta.4 · Pasos perdidos

- El Salón del Congreso tiene tres oleadas propias en campaña y Entrenamiento: el vestíbulo, el apagón y la vuelta de la luz. En la oscuridad guían la linterna, los fogonazos y las luces de emergencia.
- En la tercera oleada una técnica repara la caja de emergencia detrás de nuestro parapeto, sin tapar la acción. Se cubre cuando le apuntan y baja la palanca al terminar cada circuito. La barra TÉCNICA muestra lo que aguanta. Con los tres circuitos vuelven la luz y la radio de Ríos. La campaña guarda al comenzar la oleada y cierra con la viñeta «Señal recuperada».
- En la Plaza ya no hay puestos aliados ni vehículos propios: la Legión tira contra el Congreso y hay que defenderlo. La barra CONGRESO muestra cuánto resiste. Si llega a cero, se pierde.
- Lo atacan enemigos que te dan la espalda. Los fusileros pican la fachada, los lanzacohetes abren boquetes y los que llevan una bomba cruzan la plaza y suben la escalinata para volar la puerta. Si los bajás en camino, la carga les explota encima.
- El daño descubre por zonas una segunda pintura del mismo Congreso bombardeado, calzada con el fondo: ladrillo a la vista, columnas partidas, ventanas en llamas. Queda durante todo el nivel y en los puntos de control.
- Los tiradores de la 9 de Julio y los observadores de la Plaza usan las ventanas pintadas de cada fondo. Se enciende una luz adentro, asoma una silueta y brilla la mira. El vidrio roto queda en esa misma ventana. Se quitaron los marcos y los recuadros agregados.
- Las torretas de Avenida de Mayo giran con dieciséis vistas exactas, cada 6°, pintadas sobre una guía 3D. La bala sale de la boca del cañón. Se corrigió un error por el que tardaban varios segundos en abrir fuego. Los vehículos se ordenan por distancia con soldados y coberturas.
- Los vehículos cabecean al frenar, al tirar y al recibir impactos. Guardan las marcas de bala, se prenden fuego y arrastran la goma pinchada. Los blindados cambian de lugar después de cada ráfaga.
- Los vehículos ya no usan láser: antes de tirar late la lente roja de la torreta. Al destruirlos hay una explosión en cadena, chapas encendidas y una columna de humo negro que queda en la calle.
- El jefe de cada blindado se asoma entre ráfagas. Sin él, la torreta tira más lento. Una granada con la escotilla abierta arranca la torreta, que vuela y queda en la calle. Si cae el conductor de un transporte, el camión se frena.
- Hojas de arte nuevas generadas con Nano Banana Pro. `herramientas/empaquetar_hojas.py` las recorta y arma el atlas.

## 2.0.0-beta.3 · Bajo la cúpula

- Plaza del Congreso tiene tres oleadas propias en campaña y Entrenamiento. Tres puestos aliados cubren las escalinatas y reciben ataques que Cabral puede interrumpir.
- Los observadores dirigen morteros desde lo alto del Congreso. Los escombros refuerzan el parapeto y permiten resistir otro impacto a cubierto.
- La última defensa guarda los puestos, los escombros y el progreso de la partida. Un derrumbe abre la entrada al Congreso y da paso a la viñeta salteable «Brecha abierta».
- Arte de los defensores, balcones, bloques de piedra, acceso y viñeta generado con Nano Banana Pro e integrado al HTML portátil.

## 2.0.0-beta.2 · Luces en la avenida

- Cierre de la Beta 2. Los transportes disparan desde la cabina, las torretas abren fuego antes y el último disparo del blindado del Capitán rompe los sacos. Aumentó la resistencia del motor, la torreta y las ruedas. Las carrocerías calcinadas permanecen en la calle y en los puntos de control.

- Avenida de Mayo suma tres oleadas en campaña y Entrenamiento. Dos transportes desembarcan tropas, cuatro blindados cruzan la avenida y el Capitán llega en su vehículo de mando.
- Las ruedas, las torretas y el motor responden a los impactos. Las explosiones cercanas también dañan los vehículos. Sosa anuncia el paso aliado, Acosta señala la rejilla y Ríos coordina el ataque.
- La campaña guarda antes del blindado de mando y del duelo a pie. Los controles de versiones anteriores conservan el acceso directo al Capitán.
- «Paso libre» cierra el nivel con una viñeta salteable. El arte de la columna y del Congreso se generó con Nano Banana Pro y se incluye en el HTML portátil.

## 2.0.0-beta.1 · Kilómetro cero

- Cierre con arte de Nano Banana Pro para los tiradores y El Vigía. Se alineó la óptica con los rifles y se ajustó el texto de la placa final.

- Nueva misión de la 9 de Julio en campaña y Entrenamiento. Ocho ventanas con persianas, cristales que se rompen y tiradores que cambian de posición.
- El Vigía usa señuelos y dispara contra el parapeto. La campaña guarda antes de la tercera oleada y restaura los daños y el puntaje al reintentar.
- Ríos, Acosta y Sosa se presentan en el parte y aparecen por radio. La viñeta salteable de cierre muestra el cruce del convoy y la bonificación por precisión en altura.

## 2.0.0-alpha.5.4 · Los camiones frenan los tiros

- El hidrante y el blindado bloquean los disparos enemigos que vienen de atrás. Antes, los escuderos de Constitución te pegaban a través del camión. La mira láser de los tiradores tampoco lo atraviesa.

## 2.0.0-alpha.5.3 · Último tren: plaza siempre con enemigos

- En las oleadas 2 y 3 de Constitución la plaza ya no se queda solo con los escuderos al fondo: mientras dura el embarque o la partida, siempre hay al menos tres soldados comunes entre los que pelean y los que están por entrar, a veces un granadero. Terminan con el objetivo.

## 2.0.0-alpha.5.2 · Último tren: viñeta ilustrada y escudo

- La viñeta de cierre usa una placa ilustrada: Cabral, de espaldas, mira cómo el último tren sale de la estación, con humo y faroles de cola que laten. La bomba del zapador también tiene arte nuevo.
- En el juego, el escudo de los escuderos se llama «escudo» («ESCUDO ROTO» al partirse).

## 2.0.0-alpha.5 · Último tren: misión completa

- Constitución se cierra con una viñeta de historieta «ÚLTIMO TREN · MISIÓN CUMPLIDA»: el tren se aleja de la estación y aparecen la evacuación, la integridad, las bajas, la precisión, la mejor racha y la bonificación por proteger el tren. Se saltea con Enter, Espacio, clic o el mando.
- Los saboteadores ahora son zapadores: ojos naranja, una bomba con luz roja en las manos y un ícono sobre la cabeza. Corren en zigzag, ceban la bomba y la tiran contra la reja. Pegarle a la bomba la hace estallar en sus manos.
- El escudo se rompe a la vista: abolladuras, grietas, una barra de aguante y las dos mitades que vuelan con «ESCUDO ROTO». El escudero se mueve detrás del escudo, se asoma por arriba o por el costado y, sin escudo, corre a cubrirse.
- Sonido del andén: altavoces de la estación, murmullo de la gente, puertas, frenos, golpe de ruedas y percusión que se acelera con la salida. La radio suma al guarda, al maquinista y comunicaciones interceptadas de la Legión.
- En Entrenamiento las oleadas de Constitución llevan el nombre de su parte de la misión.

## 2.0.0-alpha.3 · Último tren: proteger la partida

- La tercera oleada de Constitución muestra **PROTEGÉ EL TREN · %** y la barra **TREN** con su integridad. Suena la bocina, la formación arranca despacio y acelera. El avance del tren es el de la misión.
- Los saboteadores ponen cargas frente a los arcos con el tren detrás. Se anuncian por radio y con un cartel, y tienen un reloj sobre la cabeza y un pitido que se acelera. Desde la segunda ola los cubre un escudero con su escudo. Al 72 % llega el último ataque coordinado.
- Cada carga que explota baja la integridad y frena el tren, que queda humeando. Si el tren queda destruido, la misión se pierde.
- Hay punto de control al comenzar la oleada: el reintento vuelve al tren detenido. Cuando el tren sale, la Legión se repliega y la oleada se gana.

## 2.0.0-alpha.2.2 · Último tren: escudo y caminata

- El escudo de los escuderos usa el arte nuevo, con visor, emblema de la Legión e impactos.
- Los pasajeros y el guarda caminan sin saltos: el paso es continuo, el pie no patina y el cuerpo baja al pisar.

## 2.0.0-alpha.2.1 · Último tren: escuderos y arte nuevo

- Los asaltantes de la segunda oleada llevan escudo. Frena las balas de frente. Para tirar se asoman por encima y dejan la cabeza expuesta. Una granada se lo arranca y suficientes tiros lo parten.
- Las escuadras llegan seguidas, sin pausas largas, y la oleada regular conserva todos sus enemigos. Si dejás una escuadra plantada, llega otra por el acceso libre.
- El tren, los pasajeros, el guarda, el humo y las chispas usan arte nuevo. Los pasajeros caminan con cuatro cuadros y se ven en las ventanillas.

## 2.0.0-alpha.2 · Último tren: cubrir la evacuación

- La segunda oleada de Constitución muestra **EVACUACIÓN · %**. La gente sube mientras los accesos oeste y este estén libres. Un acceso cortado frena el embarque a la mitad, los dos lo detienen y el avance nunca retrocede.
- Los asaltantes corren a pararse frente a un arco y lo cortan hasta que caen. Antes de cada ráfaga se ve el destello del arma. Llegan en escuadras según el avance, con un granadero que obliga a moverse.
- Sobre cada arco hay un cartel celeste, ámbar o rojo, y la radio avisa qué acceso cortaron o liberaron. La gente de un acceso cortado vuelve detrás del pilar.
- Al subir el último pasajero se cierran las puertas. La oleada termina cuando no quedan enemigos.

## 2.0.0-alpha.1 · Último tren (rama `2.0-ultimo-tren`)

- Constitución pasa a ser una misión: el último tren de evacuación está detenido detrás de los arcos y hay que mantener abierta la estación. La primera oleada muestra **DESPEJÁ LOS ACCESOS** con el avance y una barra compacta.
- Se ven la locomotora y cuatro coches sobre un andén elevado, con las ventanillas encendidas, puertas abiertas, faro, vapor y reflejos en el piso. La gente sale de detrás de los pilares y sube al tren, y un guarda revisa la formación con el farol. No se les puede disparar.
- Mensajes breves de radio a la izquierda de la pantalla al empezar cada oleada y al despejar los accesos. No detienen el combate.
- El parte de misión de Constitución cuenta la evacuación y su objetivo. En WebXR la muñeca muestra el objetivo.
- Las otras seis misiones, Balcón infinito, Desafío 32, la instrucción guiada y los guardados de 1.9.2 a 1.9.5 siguen igual.

## 1.9.5 · Racha de fuego (web, cerrada)

- Segunda tanda con seis distinciones, un único aviso lateral y cámara lenta selectiva sin zoom. En WebXR se mantiene la prioridad de las alertas de peligro en la muñeca.

- El multiplicador de puntos sube de ×2 a ×8 al llegar a 2, 3, 5, 8, 12, 15 y 20 bajas. Se mantiene la escala de carga del apoyo aéreo de 1.9.4.
- El indicador lateral cambia de color, muestra el tiempo restante y se atenúa cerca de la mira. En WebXR aparece en la muñeca cuando no hay un aviso de combate.
- Cada baja tiene una nota ascendente y los hitos desde Imparable llevan percusión. Los tiros a la cabeza se distinguen por el sonido seco y la doble cruz carmesí. Las bajas de precisión suman un contador aparte y muestran los puntos en dorado.
- La reacción del cuello se acentúa en la caída. La breve pausa de impacto pasa de 45 a 60 ms al abatir de un tiro a la cabeza. Con movimiento reducido se conservan los 45 ms y se omiten los gestos y desplazamientos adicionales.
- El cierre del nivel muestra la mejor racha. Los nuevos puntos de control recuerdan ese máximo sin reanudar combos activos. Siguen funcionando las partidas de 1.9.4.

## 1.9.4 · Línea de frente (web, cerrada)

- La campaña guarda al inicio de los siete niveles y antes de los jefes de los niveles 3, 6 y 7. La portada y la pantalla de derrota indican qué encuentro se retoma.
- Continuar una partida de 1.9.2 o 1.9.3 actualiza el guardado en el mismo lugar. El reintento conserva las mejoras, la dificultad, las bajas y los puntos del último guardado.
- Al retomar un jefe vuelven las roturas del escenario y los enemigos pendientes. Cabral tiene el cargador lleno, al menos el 60 % de vida y como mínimo una granada más las de la mejora.
- El avance de la oleada y el objetivo de cada enfrentamiento se leen bajo el número de oleada.

## 1.9.3 · Peso del combate (web, cerrada)

- La instrucción y la guía de combate se abren desde Entrenamiento. Se retiraron los consejos automáticos y las fichas que tapaban la acción al aparecer un Pesado o un Demoledor.
- Las medallas se anuncian fuera del combate. Las entradas del Capitán y el Comandante congelan la acción desde el primer cuadro y se pueden saltear.

- Los rivales reaccionan con el brazo, la pierna o la cabeza según dónde pegó la bala. El lado del golpe y el arma influyen en la caída. Las explosiones conservan su impulso propio.
- Cabral carga el hombro sobre los sacos que quedan. Al cambiar de cámara manualmente, el arma o el cuerpo entran en cuadro sin ampliar el escenario.
- Las seis armas tienen retroceso y humo propios. Las vainas suenan al tocar el piso. En primera persona se ve el cambio de cargador con el guante del atlas, también desde cobertura.
- En WebXR la pistola mueve la corredera y el cargador, las vainas salen del control y la muñeca señala el momento de la recarga perfecta.
- Se mantienen la cadencia, el daño, los tiempos de recarga y el formato de guardado.
- La zancada acompaña el desplazamiento real y se detiene contra los bordes. Cabral flexiona las piernas al salir de la rodada y acomoda el torso al recargar.
- El retroceso y el descenso por calor dependen del tiempo transcurrido. Se corrigió el encuadre del arma al apuntar a las esquinas superiores.
- Al cruzarse los pies, el tropiezo sigue la pierna alcanzada. Al caer de costado, las botas acompañan el arrastre de la cadera hasta quedar apoyadas.

## Sin publicar · Prototipo de realidad virtual

- En Meta Quest 2 aparece **JUGAR EN VR · CONSTITUCIÓN** en la portada. Se juegan las tres oleadas de la estación con profundidad real para cada ojo.
- Estás dentro de la plaza: los sacos te quedan a medio metro y a la altura del pecho, y se rompen por tramo como en el juego. Alrededor hay piso mojado, cajas y barreras, faroles, edificios en la niebla y lluvia. La estación ya no se ve como una pantalla: se funde con el resto.
- Te cubrís agachándote de verdad, o tocando el grip derecho, que te deja agachado hasta que lo volvés a tocar. Al disparar agachado te asomás por encima de los sacos.
- Las granadas enemigas caen arriba de los sacos, frente a vos. Se agarran con el grip y se tiran de vuelta con el envión de la mano, o adonde apunta el control. Asomarte o correrte con el cuerpo también te mueve en el juego.
- La pistola está en la mano. El tiro sale del control y pega donde se ve, también cuando te asomás. Vida, munición y avisos aparecen en la muñeca izquierda.
- Sin sacudidas ni giros de cámara en el casco. Las explosiones y los impactos vibran en los controles.
- Si el casco no llega a 72 cuadros, la escena del juego baja a 36 o 24 cuadros y la sala sigue a ritmo completo. El tablero muestra cuánto tarda cada cuadro.
- Con `?vr` en la dirección aparece una vista de prueba en la pantalla, con los dos ojos lado a lado.

## Instrucción · Entrenamiento

- El sargento enseña en Constitución a disparar, cubrirse, recargar, correr, rodar, devolver granadas, usar barriles, activar la furia, pedir apoyo aéreo y cambiar la cámara. Cada paso avanza cuando lo hacés y muestra el control que usás.
- La instrucción se puede saltear y repetir. No da puntos ni medallas y mantiene intactas las coberturas, los barriles y el decorado.
- La guía reúne consejos para enfrentarse al Tirador, al Pesado y al Demoledor, controlar el calor del arma y usar la furia y el apoyo aéreo.

## Escenarios

- Los objetos rompibles de los seis niveles toman la luz de cada pintura: semáforo, nomenclador y taxi en la 9 de Julio, cartel del café, hidrantes, jacarandá, arañas y reflectores.

## 1.9.2 · Buenos Aires bajo fuego

- El tren cruza detrás de las rejas de la estación en la primera oleada. Se escucha la bocina y el paso de las ruedas. La luz de los coches se refleja en el piso.
- Se pueden romper los faroles suspendidos de primer plano, la vidriera central y el reloj. Los laterales de la fachada conservan su iluminación original. El daño se conserva entre oleadas y se limpia al reintentar.
- En la 9 de Julio pasan taxis y se pueden dañar el semáforo y el cartel. En Avenida de Mayo se desprende el cartel del café y se apagan las bombitas de a una.
- En el Congreso, los disparos desprenden gajos del jacarandá en la plaza y derriban las arañas del Salón en dos tiempos.
- En Plaza de Mayo se abren los hidrantes. En el Cabildo, cada reflector tiene su propio haz, lente y soporte.
- La vista clásica sigue disponible con B y los blancos del juego tienen prioridad sobre el decorado. El ensayo inicial espera a que se carguen los scripts de los niveles y la interfaz.

## 1.9.1 · Buenos Aires en 2.5D

- Los siete escenarios tienen profundidad, sombras proyectadas y una iluminación propia. El Salón conserva el mármol seco y el Cabildo mantiene la perspectiva elevada.
- La 9 de Julio suma señales suspendidas y faros lejanos. Avenida de Mayo tiene un café y una guirnalda. En el Congreso se mueven el jacarandá y las arañas del Salón. En Plaza de Mayo vuelan papeles entre las palmeras y desde el balcón se ven los reflectores bajo las banderolas.
- La opción **Escenarios en 2.5D** conserva la preferencia del prototipo. Mantené B en el teclado para comparar en cualquier nivel. Movimiento reducido aquieta las nuevas animaciones ambientales.

## 1.9.1-constitucion.1 · Prueba visual

- Se retiró el zoom al ganar una oleada en todos los modos. La última baja conserva una cámara lenta breve y el resumen entra suavemente. Ya no hay espera adicional antes de recoger el botín.
- Solo en Constitución, los faroles suspendidos, el vapor, el piso y el cielo se desplazan a distintas profundidades. Las explosiones se reflejan en el piso y cambian la luz de las coberturas y la dirección de las sombras.
- El prototipo está activo por defecto. Mantené B para comparar con la escena original o desactivalo desde Opciones.

## 1.9.0 · Impacto

- Entrenamiento reemplaza al selector de prueba. Elegí una oleada y repetila sin modificar la partida guardada, las medallas ni los récords.
- La recarga perfecta llena el cargador y enfría el arma. Pulsá otra vez al llegar al tramo verde. Si fallás, sigue la recarga normal.
- A partir de la segunda oleada, un soldado puede rodear su cobertura, acercarse, disparar tres veces y volver. Los impactos en las piernas lo hacen trastabillar y los del torso y la cabeza inclinan el cuerpo según el lado del golpe.
- Nuevos detalles de las armas en primera persona. Los fogonazos y las vainas cambian según el arma. La barra de controles se desvanece y vuelve al pausar o apuntar abajo.
- La cámara se acerca en la última baja si no hay peligro inmediato y está permitido el movimiento. El tiempo para recoger premios empieza después del acercamiento. El cartel de cierre resume bajas, puntos y si saliste ileso.
- Las doce tarjetas de mejora tienen ilustraciones y muestran el nivel que vas a obtener. Al desbloquear un arma se comparan cargador y cadencia.

## 1.8.0

- Las armas automáticas se recalientan. El caño pasa de rojo a blanco, sale humo, el tiro suena más apagado y un medidor acompaña a la mira y a las balas. Si llegan al límite, se traban unos dos segundos y largan vapor hasta enfriarse.
- A medida que se calientan pierden cadencia: al límite tiran casi a la mitad de velocidad.
- Los derrumbes sobre la barricada avisan antes y mucho más claro: franjas amarillas y negras de techo a piso, flechas hacia la salida, alarma propia y golpes que se aceleran. El aviso tapa a cualquier otro.
- Tirando en ráfagas cortas no se traban. Recargar las enfría más rápido, las pistolas no se recalientan y en furia el calor no cuenta.
- Con el arma trabada, Cabral se esconde solo si estaba asomado, y los enemigos aprovechan.
- El arma ya no se recarga sola entre oleadas: seguís con las balas que te quedaron. Solo un arma nueva viene llena.

## 1.7.1

- La furia tiene menos fuego: las llamas quedan en las esquinas y los enemigos se ven completos.
- Los enemigos ya no aparecen flotando sobre la pared o los árboles del fondo. Cada nivel sabe hasta dónde llega su piso, y en Avenida de Mayo y el Salón del Congreso entran por los costados.
- El hidrante moja a dos enemigos como mucho y les saca menos de la mitad que antes.
- El capitán y el comandante tienen un 30 % más de vida.
- En tercera persona, Cabral sostiene la radio contra la oreja, también agachado. Antes el brazo se veía suelto.

## 1.7.0

**El comandante**
- Elige sus ataques según lo que hacés. Si te quedás cubierto, te saca; si recargás, embiste; si entrás en furia, levanta un escudo. No repite los dos últimos.
- Suma pisotón con onda, cohetes que se pueden derribar, barrido con el visor, embestida que rompe las coberturas, escudo y orden de ataque. Salta, esquiva granadas y desde la tercera fase escapa de los aviones si no está agotado.
- Agotado o aturdido, el núcleo queda expuesto y recibe un 50 % más de daño. Para aturdirlo, rompé el escudo, tirale mientras toma carrera o dejá un barril en su camino.
- Pasa de 225 a 270 de vida base y deja un botiquín en cada cambio de fase.

**Presentaciones**
- El comandante cae frente a la Casa Rosada y el capitán entra dando la orden de ataque. Se saltean con Enter, Espacio o clic.
- El Pesado y el Demoledor tienen una ficha la primera vez que aparecen en la partida.

**Enemigos**
- Anticipan hacia dónde corrés, se asoman del lado que no estás mirando, escapan de las granadas y aprovechan tu recarga. Si te quedás mucho tiempo escondido, te van a buscar.
- El capitán tiene comportamiento propio: esquiva, barre con ráfagas y con el silbato hace atacar a todos juntos.

**Derrumbes**
- Caen bloques de mampostería que rebotan, se parten y dejan escombros y polvo. Se anuncian con crujidos, cascotes y una sombra que crece.
- También se desprenden cornisas en la calle, que aplastan a los enemigos.
- Las coberturas pierden pedazos antes de romperse. Por el hueco se ve y se puede tirar.

**Cabral**
- En furia recibe el 12 % del daño. La ciudad se apaga, los enemigos se ven al rojo aun detrás de las coberturas, el arma arde y los que caen se prenden fuego.
- Para pedir el apoyo aéreo saca una radio, con estática y voces. Se puede seguir tirando mientras habla. Dentro del Congreso solo hay estática.

## 1.6.1

- La portada ya no muestra avisos del combate, como «Pulso · Movete», al abrir el juego o al volver de una partida.

## 1.6.0

- Se puede disparar agachado. Con el gatillo apretado, Cabral levanta el torso y apoya el arma sobre los sacos. Al soltarlo, se vuelve a esconder.
- Asomado recibe la mitad del daño de las balas. Recargando, sin balas o sin disparar, la cobertura protege como siempre.
- En primera persona la vista sube por encima de los sacos y el arma entra desde abajo. En tercera, queda con las rodillas flexionadas y el retroceso le mueve la espalda. Los tiros levantan tierra de los sacos.

## 1.5.1

- Se reemplazó la síntesis de disparos, recargas y gatillo vacío por un banco de 34 muestras CC0. Cada etapa del arsenal tiene su propia selección y alterna tomas sin repetir la anterior.
- La recarga acompaña las mejoras de velocidad. El sonido de los enemigos cambia con su posición y distancia.
- La prueba de audio comprueba los seis perfiles, el inicio de los disparos y la posición estéreo en Chrome.
- La barricada se rompe saco por saco. Con un golpe, los sacos de arriba se vencen, se rasgan y pierden arena. Con dos, saltan en pedazos y queda un montón de arena, jirones y hollín.
- El comandante vuelve a tener brazos, manos y arma a la vista: la coraza los tapaba. Las hombreras acompañan el movimiento de cada brazo.
- El juego ya no se traba cuando aparece el comandante, al romperse los sacos ni con la primera sacudida de cámara.

## 1.5.0

- Desde la segunda oleada del Obelisco aparece el Demoledor, reconocible por sus hombreras amarillas. Dos pulsos rompen un sector de la barricada. Interrumpí la carga eliminándolo o salí del sector señalado.
- Los cinco sectores conservan su daño entre oleadas del mismo nivel. El triángulo señala tu posición. El gris indica cobertura intacta, el ámbar indica daño y la barra tachada indica que ya no protege.
- El comandante pasa de 98 a 225 de vida base y rompe un sector con un pulso. Recibe cuatro refuerzos en la fase II, tres en la III y cinco al volver.

## 1.4.1

- La mira distingue impactos, bajas, disparos a la cabeza y granadas devueltas o interceptadas. Se mantienen los puntos y las bonificaciones sin carteles flotantes.
- Un único aviso central prioriza el peligro sobre los premios y la recarga. Las medallas aparecen a la izquierda.

## 1.4.0

- El comandante cierra la última oleada de campaña. Lleva armadura de grafito, visor y hombreras iluminadas. La barra es más grande y ya no muestra una tarjeta de acciones.
- Al caer por primera vez, el núcleo se recarga durante 1,6 segundos. El comandante vuelve una sola vez con un 65 % de la vida inicial, luces rojas y tres refuerzos. Se desplaza durante las ráfagas y descansa después de tres ataques.
- La segunda vida tiene su propio efecto de sonido y acelera la música opcional del duelo. El puntaje y la medalla se entregan al vencerlo definitivamente.

## 1.3.0

- El comandante tiene 98 puntos de vida base en lugar de 150. Cambia de fase al 65 % y al 30 %, pide refuerzos, esquiva y necesita descansar. La barra anuncia cada maniobra.
- La marcha usa seis instrumentos grabados. El duelo tiene un tema opcional que cambia con cada fase. El HTML funciona sin conexión.
- Nuevos sonidos de recarga, última bala, gatillo vacío, casquillos, impactos, sangre y viento. Desactivar la sangre también silencia su efecto.
- Pruebas en Chrome para el duelo y el banco de sonido.

## 1.2.4
- El tiempo para agarrar premios al ganar una oleada baja a 2 segundos, sin cartel.

## 1.2.3
- Nuevo sonido de gatillo en seco: un clic metálico por gatillazo, distinto en pistola y fusil.

## 1.2.2
- La muerte de Cabral ya no hace zoom ni lo deja flotando: se desploma fuera de cuadro y funde a negro.

## 1.2.1
- Al ganar una oleada hay 6 segundos para dispararles a los premios que quedaron. Si los juntás antes, sigue enseguida.
- Las granadas ganadas al cerrar un nivel pasan al siguiente. Antes se perdían.

## 1.2.0
- Camiones en los niveles de calle: el hidrante entra en la segunda oleada y saca a los enemigos de sus coberturas a chorro de agua; el blindado cruza la calle y atropella.
- Sin balas el arma gatilla en seco y pide recargar. Ya no recarga sola.
- Más sangre: chorros, charcos que crecen, manchas en las coberturas y salpicaduras en la cámara. Se puede apagar en Opciones.
- Cabral tiene animación de muerte en las dos cámaras. Se saltea con Enter, Espacio o clic.
- Los enemigos caen de rodillas, o hacia atrás si es un tiro a la cabeza, y los cuerpos quedan más tiempo.

## 1.1.0
- Cabral se agacha de verdad: flexiona las rodillas, encorva la espalda y mete la cabeza, con peso y rebote. Antes se achicaba entero.
- La misma pose mejora la rodada (ahora se hace un ovillo) y la carrera.
- En primera persona la vista cabecea al agacharse y el arma queda recogida en vez de desaparecer.
- La furia se juega siempre en primera persona y al terminar vuelve la cámara que tenías.

## 1.0.0 · CABRAL
Primera versión como proyecto. Antes se llamó «Última Guardia» (v1 a v4).

**Nuevo**
- Campaña de 7 niveles y 21 oleadas: se suma Plaza de Mayo, con su capitán.
- Progreso guardado al empezar cada nivel. Al caer se reintenta ese nivel, no la campaña.
- Historia: un parte antes de cada nivel, un final y un grado según cómo jugaste.
- Tres dificultades con récord propio.
- 15 medallas.
- Opciones: volúmenes, música en combate, movimiento reducido, ayuda de puntería y barra de controles.
- Mando con vibración, también en los menús.

**Cambiado**
- El último nivel pasa a llamarse «Balcón del Cabildo»: enfrente se ve la Casa Rosada, no el Congreso.
- La interfaz escala con la pantalla de juego; en monitores ultraanchos y 4:3 la imagen se deforma menos.
- Los récords anteriores se conservan con las claves nuevas.

**Corregido**
- El aviso para devolver una granada quedaba tapado por el arma en primera persona.
- El silencio y el «movimiento reducido» del sistema no se respetaban al volver a abrir el juego.
- Enter y Espacio no activaban el botón enfocado con el teclado.
