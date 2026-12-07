# Tiffinbox (React + Node + MongoDB)

## Run locally

1. Start MongoDB service.
2. Backend terminal:
   ```powershell
   cd D:\harmit\tiffinbox-meal-plan-edit-work\backend
   npm install
   copy .env.example .env
   npm run dev
   ```
3. Frontend terminal:
   ```powershell
   cd D:\harmit\tiffinbox-meal-plan-edit-work\frontend
   npm install
   npm run dev
   ```
4. Open http://localhost:5173 and click Admin > Meal Plans > Refresh.

The backend seeds the initial default food menu once into MongoDB. The Admin Meal Plans table loads all entries and supports Edit and Delete. Deleting individual entries will not make them reappear on later backend restarts.

Images can be uploaded in Meal Plans (JPG, PNG, WEBP, GIF, max 5 MB).
