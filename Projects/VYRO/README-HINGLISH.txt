VYRO CREATIVE STUDIO — FIXED STARTER

1) Extract this ZIP into a NEW folder (do not overwrite or run the old D:\Project\vyro folder).
2) Make sure MongoDB service is running on your PC.
3) Double-click START-VYRO.bat. It starts VYRO on port 3001.
4) Keep the black terminal window open. Open http://localhost:3001 in Chrome.
5) Health check: http://localhost:3001/api/health. It should show database: connected.

If health says disconnected, start MongoDB service and restart this BAT.
If the page is showing at port 3001 but the API is not responding, verify the health check URL above.
Signup uses name, email and password (minimum 8 characters).

For manual start inside this folder: npm install, then set PORT=3001 and run npm start.
