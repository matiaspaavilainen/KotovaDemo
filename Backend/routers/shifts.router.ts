import express, { type Request, type Response } from "express";
import {
	createShift,
	findShiftsWithEmptySpace,
	getShiftByCleanerId,
	getShifts,
} from "../data/queries.js";

const shiftsRouter = express.Router();

shiftsRouter.get("/", (_req: Request, res: Response) => {
	const shifts = getShifts.all();

	return res.status(200).json(
		shifts.map(
			({ shift_id, cleaner_id, date, start_time, end_time, jobs }) => ({
				shiftId: shift_id,
				cleanerId: cleaner_id,
				date,
				startTime: start_time,
				endTime: end_time,
				jobs,
			}),
		),
	);
});

shiftsRouter.post("/", (req: Request, res: Response) => {
	const { cleanerId, date, startTime, endTime, jobs } = req.body;
	if (!cleanerId || !date || !startTime || !endTime || !jobs) {
		return res.status(400).json({ error: "Missing required parameters" });
	}

	const newShift = createShift.get(cleanerId, date, startTime, endTime, jobs);

	if (!newShift) {
		return res.status(400).json({ error: "Failed to create shift" });
	}

	return res.status(201).json({
		shiftId: newShift.shift_id,
		cleanerId: newShift.cleaner_id,
		date: newShift.date,
		startTime: newShift.start_time,
		endTime: newShift.end_time,
		jobs: newShift.jobs,
	});
});

// not pure REST I guess but makes more sense than shiftId
shiftsRouter.get(
	"/:cleanerId",
	(req: Request<{ cleanerId: string }>, res: Response) => {
		const shift = getShiftByCleanerId.get(parseInt(req.params.cleanerId));

		if (!shift) {
			return res.status(404).json({ error: "Shift not found" });
		}

		return res.status(200).json({
			shiftId: shift.shift_id,
			cleanerId: shift.cleaner_id,
			date: shift.date,
			startTime: shift.start_time,
			endTime: shift.end_time,
			jobs: shift.jobs,
		});
	},
);

shiftsRouter.get(
	"/findEmpty/:duration",
	(req: Request<{ duration: string }>, res: Response) => {
		const shifts = findShiftsWithEmptySpace.all(
			parseFloat(req.params.duration) + 0.5,
			parseFloat(req.params.duration) + 0.5,
		);

		if (shifts.length < 1) {
			return res.status(404).json({ error: "No shifts found" });
		}

		return res.status(200).json(
			shifts.map(
				({
					shift_id,
					cleaner_id,
					date,
					start_time,
					end_time,
					jobs,
				}) => ({
					shiftId: shift_id,
					cleanerId: cleaner_id,
					date,
					startTime: start_time,
					endTime: end_time,
					jobs,
				}),
			),
		);
	},
);

export default shiftsRouter;
