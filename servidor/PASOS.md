# Conectar el ranking y las visitas

La web sigue siendo el mismo zip estático. Esto se hace una sola vez. Todo entra en los planes gratis de Cloudflare y Google.

**Ya está hecho (31/12/2026):** base `cabral`, Worker `cabral-registro` y web `https://cabral.pages.dev`. Tu página privada es https://cabral.pages.dev/registro y se abre con tu clave. Si la perdés, poné otra en el Worker, en **Settings → Variables and Secrets → CLAVE**. Los pasos quedan por si hay que rehacerlo.

## 1. La base de datos
1. En el panel de Cloudflare entrá a **D1 SQL database** y tocá **Create Database**.
2. Nombre: `cabral`. Tocá **Create**. Las tablas se crean solas.

## 2. El Worker
1. En **Workers & Pages**, tocá **Create application → Start with Hello World! → Get started**.
2. Nombre: `cabral-registro`. Tocá **Deploy**.
3. Abrí **Edit code**, borrá lo que hay, pegá entero `servidor/registro.js` y publicalo con **Deploy** (o **Save** y después **Deployments → Deploy version**).

## 3. Conectarlos
En el Worker `cabral-registro`:
1. **Bindings → Add binding → D1 database**. En *Variable name* poné `DB` y elegí la base `cabral`.
2. **Settings → Variables and Secrets → Add**, dos veces:
   - Tipo texto, nombre `ORIGENES`, valor: la dirección de tu web, por ejemplo `https://cabral.pages.dev`. Si tenés más de una, separalas con comas.
   - Tipo **Secret**, nombre `CLAVE`, valor: una clave larga que no uses en otro lado (12 caracteres o más).
3. Tocá **Deploy** para que tomen efecto.

## 4. Unirlo a la web
El registro se atiende desde la misma dirección del juego, así no aparece el nombre de la cuenta de Workers.
1. En el proyecto de la web (`cabral`), **Settings → Bindings → Add → Service binding**. En *Variable name* poné `REGISTRO` y elegí `cabral-registro`.
2. En el Worker `cabral-registro`, **Settings → Domains & Routes**, desactivá la dirección `workers.dev`.

## 5. Subir la web
Armá el zip y subilo en **Workers & Pages → cabral → Create deployment**, en *Production*:

```powershell
tar -a -c -f dist\CABRAL-2.1.0-web.zip index.html src assets _worker.js _routes.json
```

`_worker.js` y `_routes.json` tienen que ir: son la puerta `/registro`. La carpeta `servidor` no va. Las direcciones que usa el juego están en `src/servicios.js`.

## 6. Comprobar
Abrí `https://cabral.pages.dev/registro` y poné la clave. Ahí ves quién entró, los récords y las últimas partidas, y podés borrar a alguien.

## Qué se guarda
- De cada jugador con nombre: el nombre, la primera y la última vez que entró, cuántas veces y sus partidas.
- La base no guarda direcciones IP, ciudad ni correo. Cloudflare sí conserva por unos días el registro técnico de los pedidos (**Observability → Logs** del Worker). Los que juegan sin nombre no quedan en esta base.
- El puntaje se calcula en la computadora de quien juega, así que se puede falsear. El servidor rechaza los imposibles; el resto se borra desde la página privada.

## Límites gratis de Cloudflare
100.000 pedidos al Worker, 100.000 filas escritas y 5 millones leídas por día. Cada partida escribe unas cinco filas, así que alcanza para cerca de 20.000 partidas diarias. Si te pasás no se cobra: el ranking deja de responder hasta el día siguiente y el juego sigue andando.
