# Sanjivni India-wide update

## New features
- India-wide location-based care finder using OpenStreetMap/Overpass data.
- Filters: All, Hospitals, Clinics, Veterinary, Medical Shops, Diagnostics, Blood Banks.
- Radius filter: 5/10/25/50 km.
- Search by facility name/specialty.
- Current-location button.
- Real Groq-backed AI assistant through a Vercel serverless function.
- Hindi/English/Hinglish behavior, basic first-aid guidance, emergency red-flag handling.

## Important limitations
OpenStreetMap does not contain every facility in India and coverage varies by city. This is not a guaranteed national directory. For production, use a licensed/verified healthcare directory or multiple data providers.

The AI assistant requires `GROQ_API_KEY` in Vercel Environment Variables. Keep this key server-side; never put it in browser code.

## Deploy/update
Push the whole project to GitHub with this root structure:
- api/assistant.js
- api/places.js
- src/main.jsx
- src/styles.css
- package.json
- index.html
- vite.config.js
- vercel.json

Then Vercel will build the Vite frontend and deploy the `/api` functions.
