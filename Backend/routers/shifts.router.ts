import express, { type Request, type Response } from "express";
import {
	createShift,
	findShiftsWithEmptySpace,
	getShiftByCleanerId,
	getShifts,
	updateShiftJobsByCleanerId,
	updateShiftStartAndEndTime,
} from "../data/queries.js";

const shiftsRouter = express.Router();

function todayAt(hour: number, min: number): number {
	const date = new Date();
	date.setHours(hour, min, 0, 0);
	return Math.floor(date.getTime());
}

shiftsRouter.get("/", (_req: Request, res: Response) => {
	const shifts = getShifts.all();

	return res.status(200).json(
		shifts.map(
			({
				shift_id,
				date,
				start_time,
				end_time,
				jobs,
				cleaner_name,
				available,
			}) => ({
				shiftId: shift_id,
				date,
				startTime: start_time,
				endTime: end_time,
				jobs,
				cleanerName: cleaner_name,
				available,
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

shiftsRouter.put(
	"/:shiftId",
	(req: Request<{ shiftId: string }>, res: Response) => {
		const shiftId = parseInt(req.params.shiftId);
		const { jobIds, startTime, endTime } = req.body;

		updateShiftJobsByCleanerId.get(JSON.stringify(jobIds), shiftId);
		updateShiftStartAndEndTime.get(
			parseInt(startTime),
			parseInt(endTime),
			shiftId,
		);

		return res.sendStatus(201);
	},
);

shiftsRouter.get(
	"/findEmpty/:firstH.:firstM-:lastH.:lastM-:duration",
	(
		req: Request<{
			firstH: string;
			firstM: string;
			lastH: string;
			lastM: string;
			duration: string;
		}>,
		res: Response,
	) => {
		const { firstH, firstM, lastH, lastM, duration } = req.params;

		// duration of the job and 30 min break in ms
		const breakTime = 30 * 60 * 1000;
		const durationAndBreak = parseInt(duration) * 60 * 1000 + breakTime;

		const earliestShiftStartTime = todayAt(8, 0);
		const latestShiftEndTime = todayAt(17, 0);

		const earlisestJobStartTime = todayAt(
			parseInt(firstH),
			parseInt(firstM),
		);

		const latestJobStartTime = todayAt(parseInt(lastH), parseInt(lastM));

		const shifts = findShiftsWithEmptySpace.all(
			durationAndBreak,
			earliestShiftStartTime,
			durationAndBreak,
			earlisestJobStartTime,
			durationAndBreak,
			latestJobStartTime,
			durationAndBreak,
			latestShiftEndTime,
			breakTime,
			earlisestJobStartTime,
			breakTime,
			latestJobStartTime,
		);

		if (shifts.length < 1) {
			return res.status(404).json({ error: "No shifts found" });
		}

		return res.status(200).json(
			shifts.map(({ shift_id, cleaner_name }) => ({
				shiftId: shift_id,
				cleanerName: cleaner_name,
			})),
		);
	},
);

export default shiftsRouter;
