import express, { type Request, type Response } from "express";
import {
	getCleanerById,
	getCleanerByName,
	getCleaners,
	createCleaner,
	updateCleanerById,
	updateShiftJobsByCleanerId,
} from "../data/queries.js";

const cleanersRouter = express.Router();

cleanersRouter.get("/", (_req: Request, res: Response) => {
	const cleaners = getCleaners.all();
	return res.status(200).json(
		cleaners.map(({ cleaner_id, cleaner_name, available }) => ({
			cleanerId: cleaner_id,
			cleanerName: cleaner_name,
			available: Boolean(available),
		})),
	);
});

cleanersRouter.post("/", (req: Request, res: Response) => {
	const { cleanerName, cleanerPassword } = req.body;

	if (!cleanerName || !cleanerPassword) {
		return res.status(400).json({ error: "Missing required property" });
	}

	const newCleaner = createCleaner.get(cleanerName, cleanerPassword, 1);

	if (!newCleaner) {
		return res.status(400).json({ error: "Failed to create cleaner" });
	}

	return res.status(201).json({
		cleanerId: newCleaner!.cleaner_id,
		cleanerName: newCleaner!.cleaner_name,
	});
});

cleanersRouter.put(
	"/:cleanerId",
	(req: Request<{ cleanerId: string }>, res: Response) => {
		const cleanerId = parseInt(req.params.cleanerId);
		const { available } = req.body;

		updateCleanerById.get(available, cleanerId);

		return res.sendStatus(201);
	},
);

cleanersRouter.get(
	"/:cleanerIdent",
	(req: Request<{ cleanerIdent: string }>, res: Response) => {
		const cleanerIdent = req.params.cleanerIdent;

		if (isNaN(Number(cleanerIdent))) {
			const cleaner = getCleanerByName.get(cleanerIdent);

			if (!cleaner) {
				return res.status(404).json({ error: "Cleaner not found" });
			}

			return res.status(200).json({
				cleanerId: cleaner.cleaner_id,
				cleanerName: cleaner.cleaner_name,
				available: Boolean(cleaner.available),
			});
		}

		const cleaner = getCleanerById.get(parseInt(cleanerIdent));

		if (!cleaner) {
			return res.status(404).json({ error: "Cleaner not found" });
		}

		return res.status(200).json({
			cleanerId: cleaner.cleaner_id,
			cleanerName: cleaner.cleaner_name,
			available: Boolean(cleaner.available),
		});
	},
);

export default cleanersRouter;
