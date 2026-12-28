# Dr. Rahul Sinha

Responsive surgeon profile and appointment-request site built with React, Vite, NestJS, and Hostinger MySQL.

The hero uses the Gastroliver video and poster URLs provided as the visual reference. The video is muted, loops, and pauses for visitors who prefer reduced motion.

## Run locally

1. Install Node.js 20 or newer.
2. Install dependencies from the project root:

   ```sh
   npm install
   ```

3. Configure the API:

   ```sh
   Copy-Item server\.env.example server\.env
   ```

   Set the `MYSQL_*` variables in `server/.env`. Apply `server/mysql/migrations/001_create_database.sql` and then `002_expand_appointment_services.sql` in Hostinger's phpMyAdmin or MySQL console. Configure `JWT_SECRET` and the `SUPERADMIN_*` variables before starting the API.
4. Copy `client/.env.example` to `client/.env` if the API is not at `http://localhost:3000`.
5. Start both apps:

   ```sh
   npm run dev
   ```

The site runs at `http://localhost:5173`, and the API at `http://localhost:3001/api`.

## Legacy content and routes

The homepage links to the four current treatment pages under `/treatments/` and uses a focused CTA for the dedicated `/appointment/` request form. The treatment directory also organizes the remaining published WordPress pages, while article and profile pages use shared layouts rather than one-off page components.

The WordPress source archive is `client/src/content/wordpress-content.json`; the app only imports the separate route/title index in `client/src/content/wordpress-index.json`. To refresh both from the local WordPress REST API, run:

```sh
npm run import:wordpress
```

Set `WORDPRESS_API_URL` if the REST API is not at `http://localhost/drrahulsinha/wp-json/wp/v2`. This import is an explicit content update; normal builds do not need WordPress running. `client/src/content/legacy-sitemap-inventory.json` records the decisions for all 51 URLs from the old sitemap and six additional local WordPress routes. Legacy articles and treatment pages remain reachable with a review notice, but their old body content is not bundled or republished until the clinic verifies it. They are `noindex` in the meantime. The generated sitemap includes the current canonical routes in the route inventory.

Run `npm run generate:site-routes` to validate route coverage and regenerate `client/public/sitemap.xml`, `robots.txt`, `_redirects`, and `.htaccess`. The root build runs this step automatically. Deploy the redirect file supported by your host; `_redirects` is for compatible static hosts and `.htaccess` is for Apache. Both preserve the old URLs with permanent redirects where content was consolidated and provide the SPA fallback for direct visits and refreshes.

The client build also generates static page HTML for every indexed route. These files contain page-specific titles, descriptions, keywords, canonical URLs, Open Graph and Twitter metadata, and schema.org JSON-LD so social crawlers can read previews without executing JavaScript. SEO copy and keyword targets are maintained in `client/src/content/seo-pages.json`.

Appointment requests and the admin dashboard use NestJS with Hostinger MySQL. Apply the MySQL migrations in numeric order, configure the `MYSQL_*` variables, and set the JWT and superadmin variables. The route/title index is version-controlled so browsing does not depend on database credentials; the old WordPress body archive remains available for an explicit content-review and approval pass.

Database credentials are used only by the API and must never be added to client environment variables. Restrict the MySQL account to the application database and use TLS when Hostinger provides it.

## Superadmin dashboard

The protected dashboard is available at `/admin`. Apply the MySQL migrations, configure `JWT_SECRET`, `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD`, and `SUPERADMIN_NAME`, then start the API. The bootstrap account is created once when the server starts.

The dashboard includes appointment workflow management, SEO metadata, structured content blocks, administrator accounts, and audit logs. Authentication uses bcrypt password hashes, short-lived signed JWTs, server-side revocable sessions, and protected NestJS routes. Never expose `MYSQL_PASSWORD` or `JWT_SECRET` through client environment variables.
