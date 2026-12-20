# Qonaq — Apartment Rental Listings
WT2 Assignment 2 · SE-2501

Team: Bolatova Aruzhan, Korabay Ardak, Rakhat Aiym.

## Run locally
```sh
npm install
npm start
```
Open http://localhost:3000. Node.js 20+ is recommended. No database is required. The JSON files store data on disk. Sample listings and reference interior photographs are for educational use.

## Architecture
`server.js` starts the server; `app.js` configures Express; routes select controllers; controllers handle HTTP; services handle business rules; repositories read and write JSON asynchronously. Middleware handles validation, logging and errors. Shared validation and errors live in `utils/`.

## API
- GET /api/listings — list with `city`, `search`, `sort` (id, title, rooms, pricePerMonth), `order` (asc, desc), `page`, `limit` (1–100). Returns data and pagination.
- GET /api/listings/:id — get a listing.
- POST /api/listings — create (201).
- PUT /api/listings/:id — replace all editable fields (200).
- PATCH /api/listings/:id — change supplied fields (200).
- DELETE /api/listings/:id — delete (204).
- GET /api/listings/stats — totals, cities, average price, viewing request count.
- POST /api/listings/:id/viewings — request a viewing with name and date (201). Duplicate viewing requests and deletion of a listing with viewing requests return 409.

Example POST body: `{"title":"New Apartment","city":"Astana","rooms":2,"pricePerMonth":500000,"furnished":true}`. IDs are server-generated. Existing numeric IDs are preserved; new IDs are UUID strings. Invalid input returns 400; nonexistent routes/records 404; unsupported methods 405; unexpected errors 500. Logs are written to the terminal and logs/requests.log.

## Migration
Express Router replaces manual route matching; express.json replaces manually reading request chunks; express.static replaces manual static file handling; res.status/json replaces writeHead/stringify/end. The dashboard uses fetch for requests and textContent for submitted text.
