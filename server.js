// Load Node.js's built-in HTTP module to create the web server without third-party dependencies.
const http = require("node:http");
// Load the promise-based filesystem API for non-blocking file operations.
const fs = require("node:fs/promises");
// Read the optional local environment file without an extra npm dependency.
const fsSync = require("node:fs");
// Load path helpers so file paths work correctly on Windows, macOS, and Linux.
const path = require("node:path");
// Load the streaming filesystem API so large images and files are not read into memory all at once.
const { createReadStream } = require("node:fs");

// Resolve the public directory once; all website files must be served from inside this directory.
const DEFAULT_PUBLIC_DIR = path.resolve(__dirname, "public");
// Read the port from the environment, while retaining 3000 as the local development default.
const DEFAULT_PORT = Number.parseInt(process.env.PORT ?? "3000", 10);
// Define the content types browsers need in order to interpret common website assets correctly.
const MIME_TYPES = Object.freeze({
  ".html": "text/html; charset=utf-8", // Serve HTML documents as UTF-8.
  ".htm": "text/html; charset=utf-8", // Support the older .htm extension.
  ".css": "text/css; charset=utf-8", // Serve stylesheets with the correct media type.
  ".js": "text/javascript; charset=utf-8", // Serve JavaScript modules and scripts.
  ".mjs": "text/javascript; charset=utf-8", // Support modern JavaScript module files.
  ".json": "application/json; charset=utf-8", // Serve JSON data as JSON.
  ".xml": "application/xml; charset=utf-8", // Support XML documents and feeds.
  ".txt": "text/plain; charset=utf-8", // Serve plain-text resources.
  ".svg": "image/svg+xml", // Preserve scalable vector graphics.
  ".png": "image/png", // Serve PNG images.
  ".jpg": "image/jpeg", // Serve JPEG images.
  ".jpeg": "image/jpeg", // Support the alternate JPEG extension.
  ".gif": "image/gif", // Serve animated GIF assets.
  ".webp": "image/webp", // Serve modern WebP images.
  ".ico": "image/x-icon", // Serve browser icons.
  ".woff": "font/woff", // Serve legacy web fonts.
  ".woff2": "font/woff2", // Serve compressed modern web fonts.
  ".ttf": "font/ttf", // Serve TrueType fonts.
  ".eot": "application/vnd.ms-fontobject", // Support legacy embedded OpenType fonts.
  ".pdf": "application/pdf", // Serve PDF documents.
  ".mp4": "video/mp4", // Support MP4 media files if present.
  ".webm": "video/webm", // Support WebM media files if present.
  ".mp3": "audio/mpeg", // Support MP3 audio files if present.
  ".map": "application/json; charset=utf-8" // Serve source maps as JSON.
});


// Load private environment variables from the optional project-root .env file.
function loadEnvironmentFile() {
  // Resolve the local configuration file from the project root.
  const environmentPath = path.join(__dirname, ".env");
  // Leave process settings untouched when no .env file exists.
  if (!fsSync.existsSync(environmentPath)) return;
  // Read each configuration line from the local file.
  for (const line of fsSync.readFileSync(environmentPath, "utf8").split(/\r?\n/)) {
    // Ignore blank lines and comments.
    if (!line.trim() || line.trim().startsWith("#")) continue;
    // Find the first equals sign between the key and value.
    const separator = line.indexOf("=");
    if (separator < 1) continue;
    // Extract the environment variable name and value.
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    // Remove matching surrounding single or double quotes.
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    // Preserve values already configured by the operating system.
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}
// Load the optional secrets before accepting HTTP requests.
loadEnvironmentFile();

// Map short, memorable project URLs to the original mirrored website entry pages.
const CLEAN_PAGE_ROUTES = Object.freeze({
  "/maniyamanav": "/portfolio.html",
  "/maniyamanav/jarvis": "/Jarvis/index.html",
  "/maniyamanav/games": "/GAME/index.html",
  "/maniyamanav/guess": "/GAME/Guess the Number/Guess the Number.html",
  "/maniyamanav/memory": "/GAME/Memory Match Game/Memory Match Game.html",
  "/maniyamanav/click-rush": "/GAME/Click the Button Game/Click the Button Game.html",
  "/maniyamanav/snake": "/GAME/sneke game/sneke.html",
  "/maniyamanav/rps": "/GAME/Rock, Paper, Scissors/Rock, Paper, Scissors.html",
  "/maniyamanav/weather": "/Weather/index.html",
  "/maniyamanav/tiffinbox": "/TiffinBox/index.html"
});
const PROJECT_ROUTES = Object.freeze({
  "/food": "/food/demo.phpjabbers.com/service-templates/restaurant-booking-system/index.html", // Restaurant booking project.
  "/gaming": "/GAMING/themeearth.com/tf/php/blackhawak/index04b9.html", // Gaming website project.
  "/resort": "/Resort/demo.phpjabbers.com/service-templates/rental-property/index.html", // Resort and rental project.
  "/gravity-diamond": "/GravityDiamond/index.html", // Gravity Diamond website.
  "/jarvis": "/Jarvis/index.html", // JARVIS browser voice assistant.
  "/weather": "/Weather/index.html", // Weather application.
  "/game": "/GAME/index.html", // Mini-games collection.
  "/laptop-process": "/LaptopProcess/laptop.html", // Laptop Process project.
  "/vyro-quality-export-fix": "/VYRO/public/index.html", // VYRO video editor project.
});

// Send a small text response with consistent security headers and an explicit status code.
function sendText(response, statusCode, message, extraHeaders = {}) {
  response.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8", // Tell the browser this response is plain UTF-8 text.
    "X-Content-Type-Options": "nosniff", // Prevent browsers from guessing a different content type.
    "Referrer-Policy": "strict-origin-when-cross-origin", // Limit referrer details sent to other origins.
    ...extraHeaders // Allow a caller to add a small number of response-specific headers.
  });
  response.end(message); // Finish the response so the browser does not wait for more data.
}


// Send JSON with consistent content and cache headers.
function sendJson(response, statusCode, payload) {
  // Serialize the response object once.
  const body = JSON.stringify(payload);
  // Mark the response as JSON and prevent caching of API results.
  response.writeHead(statusCode, {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});
  // Complete the response with its JSON payload.
  response.end(body);
}

// Create an independently configurable server; this also makes the server straightforward to test.
function createServer(options = {}) {
  // Resolve the chosen public directory so containment checks use one canonical absolute path.
  const publicDir = path.resolve(options.publicDir ?? DEFAULT_PUBLIC_DIR);
  // Allow tests or deployments to override the project route map without changing production defaults.
  const projectRoutes = options.projectRoutes ?? PROJECT_ROUTES;

  // Handle each incoming HTTP request with asynchronous, non-blocking file operations.
  return http.createServer(async (request, response) => {
    // Permit only safe read methods; static websites do not need POST, PUT, or DELETE endpoints.
    if (request.method !== "GET" && request.method !== "HEAD") {
      response.setHeader("Allow", "GET, HEAD"); // Tell clients which methods are supported.
      return sendText(response, 405, "Method Not Allowed"); // Reject unsupported methods explicitly.
    }

    // Parse the request URL safely; malformed URLs should never reach filesystem path handling.
    let url;
    try {
      url = new URL(request.url, "http://localhost"); // A fixed base is sufficient for parsing the request target.
    } catch {
      return sendText(response, 400, "Bad Request"); // Return a client error for malformed request URLs.
    }

    // Decode URL-encoded characters so valid spaces in existing project folder names continue to work.
    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname); // Decode once; never repeatedly decode attacker-controlled input.
    } catch {
      return sendText(response, 400, "Bad Request: invalid URL encoding"); // Reject malformed percent escapes.
    }

    // Reject null bytes and backslashes before converting a URL path into a local filesystem path.
    if (pathname.includes("\0") || pathname.includes("\\")) {
      return sendText(response, 400, "Bad Request"); // These characters can create ambiguous filesystem paths.
    }

    // Fetch weather from the free Open-Meteo service; no API key or .env file is required.
    if (pathname === "/api/weather") {
      // A HEAD request returns endpoint metadata without contacting the weather provider.
      if (request.method === "HEAD") {
        response.writeHead(200, {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});
        return response.end();
      }

      // Validate the city name before sending it to the geocoding service.
      const city = (url.searchParams.get("city") ?? "").trim();
      if (!city || city.length > 80 || /[<>\u0000-\u001f]/.test(city)) {
        return sendJson(response, 400, {error:"Enter a valid city name (1–80 characters)."});
      }

      try {
        // Convert the city name into coordinates using Open-Meteo's free geocoding API.
        const geocodeUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
        geocodeUrl.search = new URLSearchParams({name:city,count:"10",language:"en",format:"json"}).toString();
        const geocodeResponse = await fetch(geocodeUrl, {signal:AbortSignal.timeout(10000)});
        if (!geocodeResponse.ok) return sendJson(response, 502, {error:"Unable to find the city right now. Please try again."});
        const geocodeData = await geocodeResponse.json();
        const matches = geocodeData.results || [];
        // Prefer an exact city-name match; if several countries match, prefer India for common local searches.
        const place = matches.find(item => item.name.toLowerCase() === city.toLowerCase() && item.country_code === "IN")
          || matches.find(item => item.name.toLowerCase() === city.toLowerCase())
          || matches[0];
        if (!place) return sendJson(response, 404, {error:"City not found. Check the spelling and try again."});

        // Request current weather using the coordinates returned by geocoding.
        const forecastUrl = new URL("https://api.open-meteo.com/v1/forecast");
        forecastUrl.search = new URLSearchParams({
          latitude:String(place.latitude),
          longitude:String(place.longitude),
          current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
          temperature_unit:"celsius",
          wind_speed_unit:"kmh",
          timezone:"auto",
          forecast_days:"1"
        }).toString();
        const forecastResponse = await fetch(forecastUrl, {signal:AbortSignal.timeout(10000)});
        if (!forecastResponse.ok) return sendJson(response, 502, {error:"Weather data is temporarily unavailable. Please try again."});
        const forecastData = await forecastResponse.json();
        const current = forecastData.current;
        if (!current) return sendJson(response, 502, {error:"The weather provider returned incomplete data."});

        // Translate the WMO weather code into a readable condition for the page.
        const weatherDescriptions = {
          0:"Clear sky",1:"Mainly clear",2:"Partly cloudy",3:"Overcast",
          45:"Fog",48:"Depositing rime fog",51:"Light drizzle",53:"Moderate drizzle",
          55:"Dense drizzle",56:"Light freezing drizzle",57:"Dense freezing drizzle",
          61:"Slight rain",63:"Moderate rain",65:"Heavy rain",66:"Light freezing rain",
          67:"Heavy freezing rain",71:"Slight snow",73:"Moderate snow",75:"Heavy snow",
          77:"Snow grains",80:"Slight rain showers",81:"Moderate rain showers",
          82:"Violent rain showers",85:"Slight snow showers",86:"Heavy snow showers",
 95:"Thunderstorm",96:"Thunderstorm with slight hail",
          99:"Thunderstorm with heavy hail"
        };
        const code = Number(current.weather_code);
        return sendJson(response, 200, {
          name:place.name,
          country:place.country_code,
          temperature:current.temperature_2m,
          feelsLike:current.apparent_temperature,
          humidity:current.relative_humidity_2m,
          windSpeed:current.wind_speed_10m,
          precipitation:current.precipitation,
          description:weatherDescriptions[code] || "Current conditions",
          isDay:current.is_day === 1,
          weatherCode:code,
          time:current.time,
          temperatureUnit:forecastData.current_units?.temperature_2m || "°C",
          windSpeedUnit:forecastData.current_units?.wind_speed_10m || "km/h",
          source:"Open-Meteo"
        });
      } catch (error) {
        // Log the technical error locally while showing a safe message in the browser.
        console.error("Open-Meteo request failed:", error.message);
        return sendJson(response, 502, {error:"Unable to connect to the free weather service. Check your internet and try again."});
      }
    }

    // Normalize the route key so /food and /food/ both open the same project destination.
    const routeKey = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
    const cleanPagePath = Object.hasOwn(CLEAN_PAGE_ROUTES, routeKey)
      ? CLEAN_PAGE_ROUTES[routeKey]
      : null;
    // Redirect clean project routes directly to their real entry pages, avoiding an intermediate loading page.
    if (Object.hasOwn(projectRoutes, routeKey)) {
      response.writeHead(302, {
        Location: encodeURI(projectRoutes[routeKey]), // Keep the redirect target URL-encoded, including folder spaces.
        "Cache-Control": "no-store", // Do not cache project redirects during development.
        "X-Content-Type-Options": "nosniff" // Keep MIME sniffing disabled on this response too.
      });
      return response.end(); // Complete the redirect without reading a file.
    }

    // Resolve the requested path relative to the public root; the leading dot keeps it inside that root.
    const requestedPath = path.resolve(publicDir, `.${cleanPagePath || pathname}`);
    // Calculate the relative path to verify that the resolved file remains inside the public directory.
    const relativePath = path.relative(publicDir, requestedPath);
    // Reject paths that escape the public directory, including traversal attempts using encoded dot segments.
    if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
      return sendText(response, 403, "Forbidden"); // Never expose files outside the website's public folder.
    }

    // Resolve directories to their index.html file and return a clean 404 for missing resources.
    let filePath = requestedPath;
    let fileStats;
    try {
      fileStats = await fs.stat(filePath); // Check whether the requested path exists and inspect its type.
      if (fileStats.isDirectory()) {
        filePath = path.join(filePath, "index.html"); // Use index.html as the default directory document.
        fileStats = await fs.stat(filePath); // Confirm that the directory contains its index file.
      }
      if (!fileStats.isFile()) {
        return sendText(response, 404, "404 - Page not found"); // Do not stream directories or special filesystem objects.
      }
    } catch (error) {
      if (error.code === "ENOENT" || error.code === "ENOTDIR") {
        return sendText(response, 404, "404 - Page not found"); // Missing files and invalid directory segments are 404s.
      }
      if (error.code === "EACCES" || error.code === "EPERM") {
        return sendText(response, 403, "Forbidden"); // Permission failures must not reveal filesystem details.
      }
      console.error("Unable to inspect requested file:", error); // Log unexpected server-side errors for debugging.
      return sendText(response, 500, "500 - Internal server error"); // Keep internal error details out of browser responses.
    }

    // Determine the MIME type from the final file extension, with a safe binary fallback.
    const contentType = MIME_TYPES[path.extname(filePath).toLowerCase()] ?? "application/octet-stream";

    // Keep clean URLs in the address bar while loading relative assets
    // from the original project directory.
    let cleanHtml = null;
    if (cleanPagePath && contentType.startsWith("text/html")) {
      try {
        const originalHtml = await fs.readFile(filePath, "utf8");
        const parent = path.posix.dirname(cleanPagePath);
        const baseHref = encodeURI(parent === "/" ? "/" : parent + "/");

        if (!/<head\b[^>]*>/i.test(originalHtml)) {
          return sendText(response, 500, "Unable to load project page");
        }

        cleanHtml = originalHtml.replace(
          /<head\b[^>]*>/i,
          match => `${match}<base href="${baseHref}">`
        );
      } catch (error) {
        console.error("Unable to load clean project route:", error);
        return sendText(response, 500, "Unable to load project page");
      }
    }
    // HTML is revalidated so recent edits appear immediately; static assets may be cached briefly.
    // Always revalidate game CSS and JavaScript to deliver new updates.
    const isGameAsset =
      /^\/GAME\//i.test(pathname) &&
      (contentType.startsWith("text/css") ||
       contentType.includes("javascript"));

    const cacheControl =
      contentType.startsWith("text/html") || isGameAsset
        ? "no-cache"
        : "public, max-age=3600";

    // Set browser security and caching headers before sending the file body.
    response.writeHead(200, {
      "Content-Type": contentType, // Tell the browser how to interpret the response body.
      "Content-Length": cleanHtml === null ? fileStats.size : Buffer.byteLength(cleanHtml, "utf8"), // Provide the exact file size for efficient transfer handling.
      "Cache-Control": cacheControl, // Apply suitable caching behavior for documents and assets.
      "X-Content-Type-Options": "nosniff", // Prevent MIME-type sniffing.
      "X-Frame-Options": "SAMEORIGIN", // Prevent other websites from embedding this site in a frame.
      "Referrer-Policy": "strict-origin-when-cross-origin", // Avoid leaking full paths to unrelated origins.
      "Permissions-Policy": (/^\/Jarvis(?:\/|$)/i.test(pathname) || routeKey === "/maniyamanav/jarvis")
          ? "camera=(), microphone=(self), geolocation=()"
          : "camera=(), microphone=(), geolocation=()" // Disable browser capabilities these static sites do not need.
    });

    // HEAD requests return the same headers as GET but intentionally omit the response body.
    if (request.method === "HEAD") {
      return response.end(); // Complete the header-only response.
    }

    // Clean entry pages are returned directly, without a redirect.
    if (cleanHtml !== null) {
      return response.end(cleanHtml);
    }

    // Stream the file to the browser to avoid loading large images and scripts entirely into RAM.
    const fileStream = createReadStream(filePath);
    // Handle a read failure without leaking local filesystem paths to the browser.
    fileStream.on("error", (error) => {
      console.error("Unable to stream requested file:", error); // Preserve diagnostic details in the server console.
      if (!response.headersSent) {
        sendText(response, 500, "500 - Internal server error"); // Send an error if the response has not started.
      } else {
        response.destroy(error); // Terminate an incomplete response when headers or data were already sent.
      }
    });
    // Pipe the file stream directly into the HTTP response with built-in backpressure handling.
    fileStream.pipe(response);
  });
}

// Start the server only when this file is executed directly, not when imported by automated tests.
if (require.main === module) {
  // Validate the configured port before asking Node.js to bind a network socket.
  if (!Number.isInteger(DEFAULT_PORT) || DEFAULT_PORT < 1 || DEFAULT_PORT > 65535) {
    console.error("Invalid PORT value. Choose a number between 1 and 65535."); // Explain the configuration problem.
    process.exitCode = 1; // Mark the process as failed without abruptly terminating pending output.
  } else {
    // Create the production server using the default public folder and project route configuration.
    const server = createServer();
    // Listen on all interfaces so local devices can reach the server when the network permits it.
    server.listen(DEFAULT_PORT, () => {
      console.log(`Website hub is running at http://localhost:${DEFAULT_PORT}`); // Print the local development URL.
      console.log("Available projects: /food, /gaming, /resort, /gravity-diamond, /jarvis, /weather, /game, /laptop-process, /vyro-quality-export-fix, /tiffinbox"); // Show the clean project shortcuts.
    });
    // Set a reasonable timeout so inactive keep-alive connections do not remain open indefinitely.
    server.requestTimeout = 30_000;
    // Close the server gracefully when the user stops it with Ctrl+C or the process receives SIGTERM.
    const shutdown = (signal) => {
      console.log(`\\n${signal} received. Shutting down the web server...`); // Explain why the server is closing.
      server.close((error) => {
        if (error) {
          console.error("Server shutdown failed:", error); // Report shutdown failures for troubleshooting.
          process.exitCode = 1; // Mark an unsuccessful shutdown.
        }
      });
    };
    // Register graceful shutdown handlers for common terminal and process-manager signals.
    process.once("SIGINT", () => shutdown("SIGINT")); // Handle Ctrl+C in the terminal.
    process.once("SIGTERM", () => shutdown("SIGTERM")); // Handle stop signals from process managers.
  }
}

// Export the server factory and route metadata so tests and future extensions can reuse them.
module.exports = { createServer, PROJECT_ROUTES, MIME_TYPES }; // Keep the public API intentionally small.
