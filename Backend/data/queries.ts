import database from "./model.js";

export const getCleaners = database.prepare(`SELECT * FROM cleaners`);

export const createCleaner = database.prepare(
	`
    INSERT INTO cleaners (cleaner_name, password, available)
    VALUES (?, ?, ?)
    RETURNING *
    `,
);

export const getCleanerById = database.prepare(
	`
    SELECT * FROM cleaners WHERE cleaner_id = ?
    `,
);

export const getCleanerByName = database.prepare(
	`
    SELECT * FROM cleaners WHERE cleaner_name = ?
    `,
);

export const updateCleanerById = database.prepare(
	`
    UPDATE cleaners SET available = ? WHERE cleaner_id = ?
    RETURNING *
    `,
);

export const createClient = database.prepare(
	`
    INSERT INTO clients (client_name, client_phonenumber)
    VALUES (?, ?)
    RETURNING *
    `,
);

export const getClients = database.prepare(`SELECT * FROM clients`);

export const getClientById = database.prepare(
	`
    SELECT * FROM clients WHERE client_id = ?
    `,
);

export const getClientByName = database.prepare(
	`
    SELECT * FROM clients WHERE client_name = ?
    `,
);

export const getJobsAndClients = database.prepare(
	`SELECT * FROM jobs LEFT JOIN clients ON jobs.client_id = clients.client_id`,
);

export const getJobById = database.prepare(
	`
    SELECT * FROM jobs LEFT JOIN clients ON jobs.client_id = clients.client_id WHERE job_id = ? 
    `,
);

export const createJob = database.prepare(
	`
    INSERT INTO jobs (address, service_type, size, duration, suitable_start_times, client_id)
    VALUES (?, ?, ?, ?, ?, ?)
    RETURNING *
    `,
);

export const updateJobById = database.prepare(
	`
    UPDATE jobs
    SET address = ?,
        service_type = ?,
        size = ?,
        duration = ?,
        suitable_start_times = ?
    WHERE job_id = ?
    `,
);

export const createShift = database.prepare(
	`
    INSERT INTO shifts (cleaner_id, date, start_time, end_time, jobs)
    VALUES (?, ?, ?, ?, ?)
    RETURNING *
    `,
);

export const getShifts = database.prepare(
	`SELECT * FROM shifts LEFT JOIN cleaners ON shifts.cleaner_id = cleaners.cleaner_id`,
);

export const getShiftByCleanerId = database.prepare(
	`SELECT * FROM shifts WHERE cleaner_id = ?`,
);

export const getShiftAfterDateInclusive = database.prepare(
	`SELECT * FROM shifts WHERE date <= ? ORDER BY date`,
);

// Original start_time - break - duration has to be after 8
// AND
// start_time - break - duration has to be within the possible start time for the job
// OR
// Original end_time + break + duration has to be before 17
// AND
// end_time + break has to be within the possible start time
export const findShiftsWithEmptySpace = database.prepare(
	`
    SELECT * FROM shifts
    LEFT JOIN cleaners ON shifts.cleaner_id = cleaners.cleaner_id
    WHERE ((start_time - ?) >= ? AND ((start_time - ? >= ?) AND (start_time - ? <= ?)))
    OR ((end_time + ?) <= ? AND ((end_time + ?) >= ? AND (end_time + ?) <= ?))
    `,
);

export const updateShiftJobsByCleanerId = database.prepare(
	`
    UPDATE shifts SET jobs = ? WHERE shift_id = ?
    `,
);

export const updateShiftStartAndEndTime = database.prepare(
	`
    UPDATE shifts SET start_time = ?, end_time = ? WHERE shift_id = ?
    `,
);
