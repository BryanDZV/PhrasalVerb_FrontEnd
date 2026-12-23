# 🃏 Phrasal Verbs Memory Game — Frontend

Aplicación web para practicar phrasal verbs en inglés mediante un juego de emparejar cartas. Este repositorio contiene el **frontend**; el backend (Spring Boot) está en un repositorio aparte.

> **Estado:** en desarrollo. Ya se puede jugar una partida completa: el frontend crea la partida con `POST /api/games`, el jugador gira las cartas de dos en dos y cada jugada se valida en el backend con `POST /api/games/{gameId}/moves`. Hay mensajes de error y de fin de partida. Solo existe el modo traducción y la partida no tiene puntuación.

## 🛠️ Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- Prettier (con plugin de Tailwind) y ESLint (con `eslint-plugin-tailwindcss`)

## 📋 Requisitos previos

- Node.js compatible con Next.js 16
- npm
- Git
- Backend en marcha en `http://localhost:8080`, configurado para aceptar peticiones desde `http://localhost:3000` (CORS)

## 🚀 Puesta en marcha

1. Clona este repositorio y entra en la carpeta del proyecto:

   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd phrasal-verbs-frontend
   ```

2. Instala las dependencias:

   ```bash
   npm install
   ```

3. Crea tu archivo de entorno a partir de la plantilla:

   ```bash
   cp .env.example .env.local
   ```

   Ajusta `NEXT_PUBLIC_API_URL` si tu backend no está en `http://localhost:8080`.

4. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

5. Abre [http://localhost:3000](http://localhost:3000) y pulsa **Pulsar Aquí**: aparecerán 4 cartas (2 parejas) mezcladas y boca abajo. Gira dos cartas: si son pareja se quedan boca arriba; si no, se ocultan al cabo de 1 segundo. Al acertar las dos parejas aparece el mensaje de fin y un botón para volver al inicio. Si el backend está apagado, verás un mensaje de error.

## ⚙️ Variables de entorno

| Variable              | Descripción                           | Ejemplo                 |
| --------------------- | ------------------------------------- | ----------------------- |
| `NEXT_PUBLIC_API_URL` | URL base del backend, sin barra final | `http://localhost:8080` |

`.env.local` no se sube a git; `.env.example` sí, como plantilla. Si la variable no está definida, la aplicación falla al arrancar con un mensaje claro (ver `src/lib/config.ts`).

## 📜 Scripts disponibles

| Comando         | Descripción                      |
| --------------- | -------------------------------- |
| `npm run dev`   | Inicia el servidor de desarrollo |
| `npm run build` | Genera la versión de producción  |
| `npm run start` | Sirve la versión de producción   |
| `npm run lint`  | Ejecuta ESLint                   |

## ✨ Calidad de código

- **Prettier:** formatea el código y, con su plugin de Tailwind, ordena las clases. La configuración está en `.prettierrc`. Para formatear todo: `npx prettier --write src`.
- **ESLint:** `npm run lint`. Incluye `eslint-plugin-tailwindcss`, que avisa de clases de Tailwind que no existen (`no-custom-classname`). El orden de las clases lo hace Prettier, así que esa regla de ESLint está desactivada.

## 🧩 Estructura del proyecto

```text
src/
├── app/
│   ├── page.tsx        Página principal: crea la partida, gestiona carga y error y muestra el tablero
│   ├── layout.tsx      Layout y metadatos globales
│   └── globals.css     Estilos globales y configuración de Tailwind
├── components/
│   └── GameBoard.tsx   Tablero: gira las cartas, valida cada turno y muestra errores y fin de partida
├── lib/
│   ├── api.ts          Llamadas al backend (createGame, submitMove)
│   └── config.ts       Lectura y validación de la URL de la API
└── types/
    └── Game.ts         Tipos de partida, carta, resultado de jugada y modo de juego
```

## 🔄 Cómo se comunica con el backend

```mermaid
flowchart LR
    page["app/page.tsx<br/>(use client, partida, carga y error)"] --> api["lib/api.ts<br/>createGame, submitMove"]
    page --> board["components/GameBoard.tsx<br/>tablero y turno"]
    board --> api
    api --> config["lib/config.ts<br/>API_URL"]
    config --> env[".env.local<br/>NEXT_PUBLIC_API_URL"]
    api --> types["types/Game.ts<br/>Game, Card, MoveResult, GameMode"]
    api -->|"POST /api/games"| backend["Backend Spring Boot<br/>:8080"]
    api -->|"POST /api/games/:gameId/moves"| backend
```

Los componentes nunca llaman a `fetch` directamente: toda la comunicación con el backend pasa por `src/lib/api.ts`. La página guarda la partida, el estado de carga y el error en el estado de React, y pasa a `GameBoard` las cartas, el `gameId` y una función para volver al inicio. El tablero valida cada jugada llamando a `submitMove`.

Flujo de la creación de la partida:

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Navegador (Next.js :3000)
    participant B as Backend (Spring Boot :8080)
    U->>F: Pulsa "Pulsar Aquí"
    F->>B: POST /api/games?mode=TRANSLATION&pairs=2
    alt Respuesta correcta
        B-->>F: 201 Created + {gameId, cards[]}
        F->>F: Guarda la partida en el estado y pinta las cartas
    else Error de red o estado no 2xx
        F->>F: Muestra un mensaje de error
    end
```

## 🎮 Cómo funciona un turno

```mermaid
sequenceDiagram
    actor U as Jugador
    participant G as GameBoard
    participant A as api.ts
    participant B as Backend
    U->>G: Clic en la primera carta
    G->>G: La guarda en selectedCardsIds
    U->>G: Clic en la segunda carta
    G->>A: submitMove(gameId, primera, segunda)
    A->>B: POST /api/games/:gameId/moves
    alt Respuesta correcta
        B-->>A: 200 + {match: true o false}
        A-->>G: MoveResult
        opt match es true
            G->>G: Añade las dos cartas a matchedCardsIds
        end
        G->>G: Vacía selectedCardsIds tras 1 segundo
    else 400, 404 o error de red
        A-->>G: Lanza un error
        G->>G: Muestra el mensaje y vacía selectedCardsIds
    end
```

Mientras haya 2 cartas seleccionadas, el tablero ignora los clics. Eso evita jugar una tercera carta durante la espera de 1 segundo.

### Estado del tablero

| Estado             | Qué guarda                                     |
| ------------------ | ---------------------------------------------- |
| `selectedCardsIds` | Ids de las cartas del turno actual (0, 1 o 2)  |
| `matchedCardsIds`  | Ids de las cartas ya acertadas                 |
| `error`            | Mensaje de error de la última jugada, o `null` |

Lo demás **no se guarda, se calcula** a partir de esos tres: si una carta está seleccionada (`isSelected`), acertada (`isMatched`) o visible (`isVisible`), y si la partida ha terminado (`isGameFinished`).

## 🔐 CORS

`localhost:3000` (front) y `localhost:8080` (backend) son **orígenes distintos**. El navegador solo deja que el JavaScript del front lea la respuesta si el backend la acompaña de la cabecera `Access-Control-Allow-Origin`:

```mermaid
sequenceDiagram
    participant F as Navegador (localhost:3000)
    participant B as Backend (localhost:8080)
    F->>B: POST /api/games (Origin: http://localhost:3000)
    B-->>F: 201 + JSON + Access-Control-Allow-Origin: http://localhost:3000
    Note over F: El navegador permite leer la respuesta
```

- Es una protección **del navegador**: `curl` y Postman no la aplican, por eso allí la llamada funcionaba incluso antes de configurarla.
- La solución está en el **backend**: autoriza el origen del front, que se configura con la variable `CORS_ORIGIN` (por defecto `http://localhost:3000`).
- **Jugadas con cuerpo JSON:** `submitMove` envía `Content-Type: application/json`, así que antes del `POST` el navegador hace una petición previa `OPTIONS` (_preflight_) para preguntar si el origen puede hacerlo. El backend la responde porque su configuración CORS cubre `/api/**`.

## 🃏 Tipos de datos

En `src/types/Game.ts` están los tipos que reflejan, campo por campo, las respuestas del backend:

```ts
export type Card = {
  id: string;
  text: string;
};

export type Game = {
  gameId: string;
  cards: Card[];
};

export type MoveResult = {
  match: boolean;
};
```

`GameMode` es una unión de strings con los modos disponibles (hoy solo `"TRANSLATION"`). Las cartas no incluyen la solución: el backend nunca la envía, solo responde si dos cartas concretas forman pareja.

> TypeScript no valida lo que llega por la red: si el backend cambia el JSON y estos tipos no se actualizan, el compilador no avisará. El contrato lo mantenemos a mano.

## 🧠 Decisiones de diseño

- **La validación está en el servidor.** El front solo envía los ids de las dos cartas y recibe `match`. Los mensajes de error que ve el jugador son propios del front; el detalle del backend solo va a la consola.
- **El estado del turno vive en `GameBoard`**, porque solo el tablero lo usa. `page.tsx` solo conoce la partida.
- **`key={game.gameId}` en el tablero.** Cada partida tiene un id distinto, así que React crea un tablero nuevo, con el estado vacío, cuando cambia la partida.
- **Accesibilidad básica.** Las cartas son `<button>`, con `aria-pressed` cuando están giradas y `disabled` cuando están acertadas. Los errores usan `role="alert"` y el mensaje de fin `role="status"`.

## ⚠️ Limitaciones conocidas

- Solo existe el modo `TRANSLATION`, y el número de parejas está fijado a 2 en `page.tsx`.
- El backend no registra las jugadas: las parejas acertadas y el fin de partida los calcula el front, y se pierden al recargar la página.
- Las partidas viven en memoria del backend. Si se reinicia, la partida en curso deja de existir y la siguiente jugada muestra el mensaje de error.
- No hay puntuación, contador de intentos ni cronómetro.

## 📚 Conceptos aplicados

| Concepto                             | Dónde se usa                                                                | Documentación                                                                                                          |
| ------------------------------------ | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Origen y CORS                        | El front y el backend están en puertos distintos                            | [MDN: CORS](https://developer.mozilla.org/es/docs/Web/HTTP/Guides/CORS)                                                |
| Verbos HTTP y códigos de estado      | `POST` crea la partida y devuelve 201; un `GET` da 405                      | [MDN: 405](https://developer.mozilla.org/es/docs/Web/HTTP/Reference/Status/405)                                        |
| `fetch`, `res.ok` y cuerpo JSON      | `fetch` no lanza error con un 4xx/5xx; `submitMove` envía JSON              | [MDN: Fetch](https://developer.mozilla.org/es/docs/Web/API/Fetch_API/Using_Fetch)                                      |
| `URLSearchParams`                    | Construye `?mode=...&pairs=...` sin concatenar a mano                       | [MDN: URLSearchParams](https://developer.mozilla.org/es/docs/Web/API/URLSearchParams)                                  |
| `async` / `await` y promesas         | `createGame` y `submitMove` devuelven promesas                              | [MDN: async function](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Statements/async_function)        |
| Variables `NEXT_PUBLIC_`             | Se incrustan en el JavaScript del navegador: nunca van secretos             | [Next.js: variables de entorno](https://nextjs.org/docs/app/guides/environment-variables)                              |
| Componentes de servidor y de cliente | `"use client"` permite usar estado y `onClick`                              | [Next.js: Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)      |
| Estado con `useState`                | La partida, la carga, el error y las cartas del turno                       | [React: useState](https://react.dev/reference/react/useState)                                                          |
| Estado derivado                      | Carta visible o fin de partida se calculan, no se guardan                   | [React: Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)                            |
| Arrays en el estado                  | Se crea un array nuevo en vez de modificar el anterior                      | [React: Updating Arrays in State](https://react.dev/learn/updating-arrays-in-state)                                    |
| Actualizaciones con función          | `setMatchedCardsIds((currentIds) => ...)` tras un `await`                   | [React: Queueing a Series of State Updates](https://react.dev/learn/queueing-a-series-of-state-updates)                |
| Listas y `key`                       | `GameBoard` pinta las cartas con `key={card.id}`                            | [React: Rendering Lists](https://react.dev/learn/rendering-lists)                                                      |
| Reiniciar el estado con `key`        | `key={game.gameId}` crea un tablero nuevo en cada partida                   | [React: Resetting state with a key](https://react.dev/learn/preserving-and-resetting-state#resetting-state-with-a-key) |
| Funciones como props                 | `onResetGame` avisa a la página sin que el tablero conozca la API           | [React: Passing event handlers as props](https://react.dev/learn/responding-to-events#passing-event-handlers-as-props) |
| Renderizado condicional              | Se muestra el tablero, el error, el fin de partida o el reverso de la carta | [React: Conditional Rendering](https://react.dev/learn/conditional-rendering)                                          |
| `setTimeout`                         | Las cartas fallidas se ocultan al cabo de 1 segundo                         | [MDN: setTimeout](https://developer.mozilla.org/es/docs/Web/API/Window/setTimeout)                                     |
| Roles ARIA `alert` y `status`        | Anuncian el error y el fin de partida a los lectores de pantalla            | [MDN: role alert](https://developer.mozilla.org/es/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role)             |
| Cuadrículas con Tailwind             | Las cartas se colocan en 2 columnas                                         | [Tailwind: grid-template-columns](https://tailwindcss.com/docs/grid-template-columns)                                  |
| Tipos de unión en TypeScript         | `GameMode` impide pedir un modo que no existe                               | [TypeScript: Union Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types)              |

## 🗺️ Próximos pasos

- Incorporar los modos de práctica previstos: opuestos, sinónimos y completar huecos.
- Decidir si el backend debe registrar las parejas acertadas y el fin de partida, o si lo sigue llevando el front.
