# PostApp Frontend

A journal-style React frontend for the PostApp Express API: sign in, browse photo
stories, and publish new ones with an image upload.

## Run it (needs two terminals)

Terminal 1 — backend (from the repo root, with MongoDB running locally):

```powershell
cd Backend
npm start
```

The API listens on http://localhost:8000.

Terminal 2 — frontend:

```powershell
cd Frontend
npm install   # first time only
npm run dev
```

Then open http://localhost:5173 in a browser.

The Vite dev server proxies `/postapi`, `/userapi`, and `/public` (uploaded
images) to the backend, so no extra CORS setup is needed in dev.

## Notes

- Register a new account from the sign-in page, or sign in with an existing one.
- Login sessions are short-lived (the API issues 2-minute tokens). When a
  session expires, the app signs you out with an explanation — just sign in again.
- `npm run build` produces a production bundle in `Frontend/dist`.
