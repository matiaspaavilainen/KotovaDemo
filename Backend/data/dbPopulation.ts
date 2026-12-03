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

function todayAt(hour: number, min: number): number {
	const date = new Date();
	date.setHours(hour, min, 0, 0);
	return Math.floor(date.getTime());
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
	{ clientName: "Arttu Tamminen", clientPhoneNumber: "555-0201" },
	{ clientName: "Kaisa Kajo", clientPhoneNumber: "555-0202" },
	{ clientName: "Tero Niemi", clientPhoneNumber: "555-0203" },
	{ clientName: "Janna Lieto", clientPhoneNumber: "555-0204" },
];

const jobData: Job[] = [
	{
		address: "Aleksanterinkatu 14 A",
		serviceType: "Kotisiivous",
		size: 75,
		duration: 60,
		suitableStartTimes: [todayAt(9, 30), todayAt(12, 0)],
		clientId: 0,
	},
	{
		address: "Aleksanterinkatu 18 D",
		serviceType: "Kotisiivous",
		size: 110,
		duration: 60,
		suitableStartTimes: [todayAt(12, 0), todayAt(14, 0)],
		clientId: 1,
	},
	{
		address: "Aleksanterinkatu 5",
		serviceType: "Ikkunanpesu",
		size: 90,
		duration: 120,
		suitableStartTimes: [todayAt(8, 30), todayAt(11, 0)],
		clientId: 2,
	},
	{
		address: "Aleksanterinkatu 12 C 17",
		serviceType: "Kotisiivous",
		size: 60,
		duration: 90,
		suitableStartTimes: [todayAt(9, 0), todayAt(12, 0)],
		clientId: 3,
	},
	{
		address: "Aleksanterinkatu 1",
		serviceType: "Kertasiivous",
		size: 85,
		duration: 120,
		suitableStartTimes: [todayAt(11, 0), todayAt(15, 0)],
		clientId: 4,
	},
	{
		address: "Aleksanterinkatu 14 B",
		serviceType: "Toimistosiivous",
		size: 130,
		duration: 180,
		suitableStartTimes: [todayAt(12, 0), todayAt(15, 0)],
		clientId: 5,
	},
	{
		address: "Aleksanterinkatu 52 F 13",
		serviceType: "Muuttosiivous",
		size: 55,
		duration: 180,
		suitableStartTimes: [todayAt(13, 0), todayAt(16, 0)],
		clientId: 6,
	},
	{
		address: "Aleksanterinkatu 7 A",
		serviceType: "Kotisiivous",
		size: 100,
		duration: 120,
		suitableStartTimes: [todayAt(14, 0), todayAt(15, 0)],
		clientId: 7,
	},
];

export async function populateDatabase(): Promise<void> {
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
				jobData[assignedJobIndexes[0]!]!.suitableStartTimes[0]!;
			const endTime =
				startTime +
				jobData[assignedJobIndexes[0]!]!.duration * 60 * 1000 +
				1800 * 1000 +
				jobData[assignedJobIndexes[1]!]!.duration * 60 * 1000;

			return post("/shifts", {
				cleanerId: cleaner.cleanerId,
				date: todayAt(0, 0),
				startTime,
				endTime,
				jobs: JSON.stringify(assignedJobs),
			});
		}),
	);

	console.log(
		"Mock data population complete: 4 cleaners, 8 clients, 8 jobs, 4 shifts.",
	);
}
