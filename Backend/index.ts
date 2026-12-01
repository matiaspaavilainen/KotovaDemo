import express, { type Express, type Request, type Response } from "express";
import cleanersRouter from "./routers/cleaners.router.js";
import clientsRouter from "./routers/clients.router.js";
import jobsRouter from "./routers/jobs.router.js";
import shiftsRouter from "./routers/shifts.router.js";

const app: Express = express();
const port = 3000;

app.get("/", (_req: Request, res: Response) => {
	res.send("hello");
});

app.use(express.json());

app.use("/api/cleaners", cleanersRouter);
app.use("/api/clients", clientsRouter);
app.use("/api/jobs/", jobsRouter);
app.use("/api/shifts", shiftsRouter);

app.listen(port, () => {
	console.log(`Example app listening on port ${port}`);
});
