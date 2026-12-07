# Website Project Hub — Node.js Edition

A central Node.js hub for nine web projects. It serves static website assets and provides a server-side Weather API proxy.

## Projects and local URLs

| Project | URL | Implementation |
|---|---|---|
| Main dashboard | `http://localhost:3000/` | Node.js project hub |
| Food | `http://localhost:3000/food` | Static website mirror |
| Gaming | `http://localhost:3000/gaming` | Static website mirror |
| Resort | `http://localhost:3000/resort` | Static website mirror |
| Gravity Diamond | `http://localhost:3000/gravity-diamond` | Static website |
| JARVIS AI | `http://localhost:3000/jarvis` | Browser voice assistant |
| Weather App | `http://localhost:3000/weather` | Browser UI + Node.js API proxy |
| Mini Games | `http://localhost:3000/game` | Launcher for five browser games (Click the Button, Guess the Number, Memory Match, Rock Paper Scissors, Snake) |

## Requirements and startup

- Install Node.js 18 or newer (Node.js 20 LTS or newer is recommended).
- Extract the ZIP and open this folder in VS Code.
- Run `npm start` in the project root.
- Open `http://localhost:3000` manually in Chrome or Edge. Starting the server does not automatically open a browser tab.

## Weather API configuration

The Weather app uses OpenWeather current-weather data through the local Node.js endpoint. Its API key is not stored in browser JavaScript.

1. Create an OpenWeather account and obtain an API key.
2. Copy `.env.example` to a new file named `.env` in the project root.
3. Replace the example value with your own key, for example `OPENWEATHER_API_KEY=your_real_key_here`.
4. Restart the server (`Ctrl+C`, then `npm start`).
5. Open `http://localhost:3000/weather` and search for a city.

Do not share or commit `.env`. The credential found in the uploaded Weather ZIP has not been copied into this project. If it was an active key, revoke or rotate it in your OpenWeather account and use a fresh one. Without a valid key, the Weather page opens but searches show a configuration message. A new key may take time to activate.

## JARVIS browser requirements

- Use a current Chrome or Edge browser and allow microphone permission.
- Speech recognition support depends on the browser and may require an internet connection.
- Speech synthesis depends on browser or operating-system voices.
- JARVIS is a browser-based assistant, not a native desktop assistant with unrestricted operating-system control.

## Commands

```bash
npm start       # Start the local project hub.
npm run dev     # Restart the server when server.js changes (Node.js 18+).
npm test        # Run the automated Node.js test suite.
```

No third-party npm package is required by the server.

## Technical notes and limitations

- The server uses asynchronous filesystem checks, streaming responses, path containment checks, and clean project redirects.
- The Weather endpoint validates city input, keeps the provider key server-side, applies a timeout, and returns only fields used by the UI.
- JARVIS checks speech-recognition support and handles microphone errors.
- Gravity Diamond image references were normalized for the extracted folder layout.
- Food and Resort are also mirrors. PHP-based booking, login, payment, or database features require separate Node.js API and database development.
- Gravity Diamond is served as a static website; external links still depend on their providers.
- JARVIS uses browser speech APIs. Weather requires the user's own OpenWeather API key.

## Code comments

The custom Node.js server, dashboard logic, Weather JavaScript, and JARVIS JavaScript contain explanatory comments. Original minified third-party libraries and large downloaded template files are preserved rather than mechanically commenting every generated line, because modifying vendor bundles can break them and does not make compressed code easier to maintain.


## Project 10 — TiffinBox (React + Node.js + MongoDB)

TiffinBox source is included in `Projects/TiffinBox`. The project-hub card opens `/tiffinbox`, which provides setup instructions and a link to the Vite app. It runs as its own frontend/backend processes and requires MongoDB.

**Backend (PowerShell):**
```powershell
cd Projects/TiffinBox/backend
npm install
copy .env.example .env
npm start
```

**Frontend (second terminal):**
```powershell
cd Projects/TiffinBox/frontend
npm install
npm run dev
```

Open `http://localhost:5173`. MongoDB must be running. The frontend build was not generated during integration because dependency installation did not complete in the build environment; run the commands above locally.

## One-command start (Project Hub + TiffinBox)

1. Start your MongoDB Windows service first.
2. Open this folder in VS Code and run `npm start` from the project root.
3. On first launch, the launcher automatically installs missing dependencies for the hub, TiffinBox backend, and frontend, and creates the backend `.env` from `.env.example` if missing.
4. It starts all three services: hub at `http://localhost:3000`, TiffinBox API at `http://localhost:5000`, and React app at `http://localhost:5173`.
5. Keep the terminal open. Press `Ctrl+C` to stop the launched services.

Use `npm run start:hub` if you only want to start the project hub without the TiffinBox stack.
