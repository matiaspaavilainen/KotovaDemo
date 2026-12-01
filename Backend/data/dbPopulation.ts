import { initDatabase } from "./model.ts";
import type { Job } from "../types.ts";

type CleanerRecord = {
	cleanerId: number;
	cleanerName: string;
};

type ClientRecord = {
	clientId: number;
	clientName: string;
	clientPhoneNumber: string;
};

type JobRecord = {
	jobId: number;
	address: string;
};

const apiBaseUrl = "http://localhost:3000/api";

function todayAtHour(hour: number): number {
	const date = new Date();
	date.setHours(hour, 0, 0, 0);
	return Math.floor(date.getTime() / 1000);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
	const response = await fetch(`${apiBaseUrl}${path}`, init);
	const responseText = await response.text();

	if (!response.ok) {
		throw new Error(
			`Request to ${path} failed (${response.status}): ${responseText}`,
		);
	}

	return JSON.parse(responseText) as T;
}

async function post<T>(path: string, body: unknown): Promise<T> {
	return request<T>(path, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	});
}

const cleanerNames = ["Antti A", "Bertta B", "Cecilia C", "Daniel D"];

const clientData = [
	{ clientName: "Jari Koskinen", clientPhoneNumber: "555-0101" },
	{ clientName: "Sara Lehto", clientPhoneNumber: "555-0102" },
	{ clientName: "Pentti Pennanen", clientPhoneNumber: "555-0103" },
	{ clientName: "Aliisa Jokinen", clientPhoneNumber: "555-0104" },
];

const jobData: Job[] = [
	{
		address: "Aleksanterinkatu 14 A",
		serviceType: "Kotisiivous",
		size: 75,
		duration: 1,
		suitableStartTimes: [
			[todayAtHour(9), todayAtHour(12)],
			[todayAtHour(14), todayAtHour(16)],
		],
		clientId: 0,
	},
	{
		address: "Aleksanterinkatu 18 D",
		serviceType: "Muuttosiivous",
		size: 110,
		duration: 3,
		suitableStartTimes: [[todayAtHour(10), todayAtHour(14)]],
		clientId: 1,
	},
	{
		address: "Aleksanterinkatu 5",
		serviceType: "Ikkunanpesu",
		size: 90,
		duration: 2,
		suitableStartTimes: [[todayAtHour(8), todayAtHour(11)]],
		clientId: 2,
	},
	{
		address: "Aleksanterinkatu 12 C 17",
		serviceType: "Kotisiivous",
		size: 60,
		duration: 1,
		suitableStartTimes: [[todayAtHour(9), todayAtHour(12)]],
		clientId: 3,
	},
	{
		address: "Aleksanterinkatu 1",
		serviceType: "Kertasiivous",
		size: 85,
		duration: 2,
		suitableStartTimes: [[todayAtHour(11), todayAtHour(15)]],
		clientId: 0,
	},
	{
		address: "Aleksanterinkatu 14 B",
		serviceType: "Toimistosiivous",
		size: 130,
		duration: 3,
		suitableStartTimes: [[todayAtHour(13), todayAtHour(15)]],
		clientId: 1,
	},
	{
		address: "Aleksanterinkatu 52 F 13",
		serviceType: "Muuttosiivous",
		size: 55,
		duration: 3,
		suitableStartTimes: [[todayAtHour(13), todayAtHour(16)]],
		clientId: 2,
	},
	{
		address: "Aleksanterinkatu 7 A",
		serviceType: "Kotisiivous",
		size: 100,
		duration: 2,
		suitableStartTimes: [[todayAtHour(14), todayAtHour(17)]],
		clientId: 3,
	},
];

async function populateDatabase(): Promise<void> {
	initDatabase(true);

	const cleaners = await Promise.all(
		cleanerNames.map((cleanerName) =>
			post<CleanerRecord>("/cleaners", {
				cleanerName,
				cleanerPassword: `password`,
			}),
		),
	);

	const clients = await Promise.all(
		clientData.map((client) => post<ClientRecord>("/clients", client)),
	);

	const jobs = await Promise.all(
		jobData.map((job) =>
			post<JobRecord>("/jobs", {
				address: job.address,
				serviceType: job.serviceType,
				size: job.size,
				duration: job.duration,
				suitableStartTimes: JSON.stringify(job.suitableStartTimes),
				clientId: clients[job.clientId]!.clientId,
			}),
		),
	);

	await Promise.all(
		cleaners.map((cleaner, cleanerIndex) => {
			const assignedJobIndexes = jobData
				.map((_job, jobIndex) => jobIndex)
				.filter(
					(jobIndex) => jobIndex % cleaners.length === cleanerIndex,
				);
			const assignedJobs = assignedJobIndexes.map(
				(jobIndex) => jobs[jobIndex]!.jobId,
			);
			let startTime =
				jobData[assignedJobIndexes[0]!]!.suitableStartTimes[0]![0]!;
			startTime = new Date(startTime * 1000).getHours();
			const endTime =
				startTime +
				jobData[assignedJobIndexes[0]!]!.duration +
				0.5 +
				jobData[assignedJobIndexes[1]!]!.duration;

			return post("/shifts", {
				cleanerId: cleaner.cleanerId,
				date: todayAtHour(0),
				startTime,
				endTime,
				jobs: JSON.stringify(assignedJobs),
			});
		}),
	);

	console.log(
		"Mock data population complete: 4 cleaners, 4 clients, 8 jobs, 4 shifts.",
	);
}

await populateDatabase();
