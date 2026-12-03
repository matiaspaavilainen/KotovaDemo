import express, { type Request, type Response } from "express";
import { createJob, getJobById, getJobsAndClients } from "../data/queries.js";

const jobsRouter = express.Router();

jobsRouter.get("/", (_req: Request, res: Response) => {
	const jobs = getJobsAndClients.all();

	return res.status(200).json(
		jobs.map(
			({
				job_id,
				address,
				service_type,
				size,
				duration,
				suitable_start_times,
				client_name,
				client_phonenumber,
			}) => ({
				jobId: job_id,
				address: address,
				serviceType: service_type,
				size: size,
				duration: duration,
				suitableStartTimes: suitable_start_times,
				clientName: client_name,
				clientPhoneNumber: client_phonenumber,
			}),
		),
	);
});

jobsRouter.post("/", (req: Request, res: Response) => {
	const {
		address,
		serviceType,
		size,
		duration,
		suitableStartTimes,
		clientId,
	} = req.body;

	if (
		!address ||
		!serviceType ||
		!size ||
		!duration ||
		!suitableStartTimes ||
		!clientId
	) {
		return res.status(400).json({ error: "Missing requried property" });
	}

	const newJob = createJob.get(
		address,
		serviceType,
		size,
		parseInt(duration),
		suitableStartTimes,
		parseInt(clientId),
	);

	if (!newJob) {
		return res.status(400).json({ error: "Failed to create job" });
	}

	return res.status(201).json({
		jobId: newJob.job_id,
		address: newJob.address,
	});
});

jobsRouter.get("/:jobId", (req: Request<{ jobId: string }>, res: Response) => {
	const job = getJobById.get(parseInt(req.params.jobId));

	if (!job) {
		return res.status(404).json({ error: "Job not found" });
	}

	return res.status(200).json({
		jobId: job.job_id,
		address: job.address,
		serviceType: job.service_type,
		size: job.size,
		duration: job.duration,
		suitableStartTimes: job.suitable_start_times,
		clientName: job.client_name,
		clientPhoneNumber: job.client_phonenumber,
	});
});

export default jobsRouter;
