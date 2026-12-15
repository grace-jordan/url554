# URL Shortener

This project uses a React/Vite frontend and an Express API. MongoDB stores accounts and shortened URLs. The Express server serves the built frontend and API from one Heroku app.

## Local Development

Requirements: Node.js 22 and an accessible MongoDB database (MongoDB Atlas works).

1. Install dependencies from the project root:

   ```sh
   npm install
   npm install --prefix backend
   ```

2. Copy `.env.example` to `.env` and set `MONGODB_URI` to your MongoDB connection string. Replace `JWT_SECRET` with a random value of at least 32 characters. Keep `.env` private; it is ignored by Git.

3. Keep `PUBLIC_URL=http://localhost:5000` for local short links. Leave `VITE_API_BASE_URL` empty.

4. Start the API and frontend in separate terminals:

   ```sh
   npm run dev:server
   npm run dev
   ```

   Open the Vite URL printed in the frontend terminal. Vite proxies `/api` requests to Express. Short links open directly on port 5000.

## MongoDB Atlas

1. Create an Atlas project and cluster, then create a database user with a strong password.
2. In **Network Access**, allow your current IP for local development. Heroku dynos do not have fixed outbound IPs on standard plans, so for a basic Atlas/Heroku setup allow `0.0.0.0/0` and rely on a strong database password. Use a private networking option if your plans support it.
3. Copy the Node.js connection string from **Connect**. Replace the username, password, and database name. URL-encode special characters in the database username or password.
4. Put the URI in local `.env` as `MONGODB_URI`. The app creates its collections and indexes when first used.

## Heroku Deployment

Deploy the repository root as a Node.js app. The `heroku-postbuild` script installs production backend dependencies and builds the React app; `npm start` starts Express, which serves both the API and `dist/`.

This workspace currently has no Git repository metadata. You can push the project to GitHub and connect that repository in Heroku, or initialize Git and make an initial commit before using the Heroku CLI. Then create the app and deploy from the project root:

   ```sh
   git init
   git add .
   git commit -m "Set up URL shortener backend"
   heroku create YOUR-APP-NAME
   git push heroku main
   ```

   If your deployment branch is not `main`, push that branch instead.

2. Set the production configuration variables. Use your Atlas URI and your app's exact HTTPS hostname:

   ```sh
   heroku config:set MONGODB_URI="your-atlas-connection-string" JWT_SECRET="$(openssl rand -base64 48)" PUBLIC_URL="https://YOUR-APP-NAME.herokuapp.com"
   ```

   Set configuration before testing the app. Do not commit credentials or add `.env` to the deployment.

3. Check deployment and the API health endpoint:

   ```sh
   heroku logs --tail
   ```

   Visit `https://YOUR-APP-NAME.herokuapp.com/api/health`. A healthy app returns `{"status":"ok"}`.

## API

- `POST /api/auth/register` creates an account and returns a bearer token.
- `POST /api/auth/login` accepts a username or email and password.
- `GET /api/auth/me` returns the signed-in account.
- `POST /api/urls` accepts `{ "originalUrl": "https://example.com" }`; anonymous shortening is allowed, and a valid bearer token associates the URL with an account.
- `GET /api/urls` lists the signed-in user's URLs.
- `DELETE /api/urls/:id` deletes one of the signed-in user's URLs.
- `GET /:code` redirects to the original URL and increments its click count.