import { DatabaseSync } from "node:sqlite";

const database = new DatabaseSync("./data/main.db");

const databaseSchema = `
CREATE TABLE IF NOT EXISTS cleaners (
    cleaner_id INTEGER PRIMARY KEY,
    cleaner_name TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    available INTEGER NOT NULL,
    shifts BLOB
);

CREATE TABLE IF NOT EXISTS clients (
    client_id INTEGER PRIMARY KEY,
    client_name TEXT NOT NULL UNIQUE,
    client_phonenumber TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS jobs (
    job_id INTEGER PRIMARY KEY,
    address TEXT NOT NULL,
    service_type TEXT NOT NULL,
    size REAL NOT NULL,
    duration INTEGER NOT NULL,
    suitable_start_times BLOB NOT NULL,
    client_id INTEGER NOT NULL,
    FOREIGN KEY(client_id) REFERENCES clients(client_id)
);

CREATE TABLE IF NOT EXISTS shifts (
    shift_id INTEGER PRIMARY KEY,
    cleaner_id INTEGER NOT NULL,
    date INTEGER NOT NULL,
    start_time INTEGER NOT NULL,
    end_time INTEGER NOT NULL,
    jobs BLOB NOT NULL,
    FOREIGN KEY(cleaner_id) REFERENCES cleaners(cleaner_id)
);
`;

// shouldnt have done jobs as a blob, but have the shift_id in the jobs table instead

export function initDatabase(clearExistingData = false): void {
	if (clearExistingData) {
		database.exec(`
			DELETE FROM shifts;
			DELETE FROM jobs;
			DELETE FROM clients;
			DELETE FROM cleaners;
		`);
	}

	database.exec(databaseSchema);
}

initDatabase();

export default database;
