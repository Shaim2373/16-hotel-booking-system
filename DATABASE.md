# Database and migrations

Application records are stored in SQLite at `data/app.sqlite` using `better-sqlite3`. First startup creates the records, app metadata, and schema migration tables and records schema version 1. Sample records are inserted once.

Run `npm install` then `npm start`. Back up `data/app.sqlite` before upgrades. The authentication user registry currently remains in `data/users.json`; it is not yet migrated into SQLite. Keep both files private and use persistent disk storage in deployment.
