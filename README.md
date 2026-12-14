# Apartment Rental Listings
WT2 Assignment 1 | Team: Ayim, Ardak, Aruzhan

Run `npm start` and open http://localhost:3000. No dependencies or npm install needed. `npm run dev` restarts on code changes. Use the current Node.js LTS.

Resource: listings. Filter: city. Fields: id, title, city, rooms, pricePerMonth, furnished. Initial records are illustrative, not real offers.

- GET /api/listings
- GET /api/listings?city=Astana
- GET /api/listings/1
- POST /api/listings (JSON, omit id)

Errors: 400 invalid data, 404 unknown path or id, 405 wrong method, 500 unexpected error. Logs: logs/requests.log.

Storage uses an asynchronous queue to prevent overlapping read/write operations. IDs are generated on the server. Frontend uses fetch and textContent. No Express or database.
