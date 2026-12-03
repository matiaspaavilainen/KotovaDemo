import express from "express";
import cleanersRouter from "./routers/cleaners.router.js";
import clientsRouter from "./routers/clients.router.js";
import jobsRouter from "./routers/jobs.router.js";
import shiftsRouter from "./routers/shifts.router.js";
import path from "node:path";

const app = express();
const __dirname = path.resolve();
const port = 3000;

app.use(express.json());

app.use(express.static(path.join(__dirname, "dist")));

app.use("/api/cleaners", cleanersRouter);
app.use("/api/clients", clientsRouter);
app.use("/api/jobs/", jobsRouter);
app.use("/api/shifts", shiftsRouter);

const demoMode = process.argv.includes("--demo");

const server = app.listen(port, async () => {
	console.log(`Example app listening on port ${port}`);

	if (demoMode) {
		try {
			const { populateDatabase } = await import("./data/dbPopulation.ts");
			await populateDatabase();
		} catch (error) {
			console.error("Demo database population failed:", error);
			server.close(() => {
				process.exitCode = 1;
			});
		}
	}
});
