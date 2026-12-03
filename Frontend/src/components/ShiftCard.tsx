import axios from "axios";
import { type Job, type Shift } from "../types";
import {
	useEffect,
	useMemo,
	useState,
	type Dispatch,
	type SetStateAction,
} from "react";

const formatTime = (time: number): string => {
	return new Date(time).toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
	});
};

const getJobById = async (jobId: number): Promise<Job | null> => {
	const response = await axios.get(`/api/jobs/${jobId}`);
	const job = response.data;
	if (!job) return null;

	const jobObj: Job = {
		jobId: parseInt(job.jobId),
		address: job.address,
		serviceType: job.serviceType,
		size: parseInt(job.size),
		duration: parseInt(job.duration),
		suitableStartTimes: JSON.parse(job.suitableStartTimes),
		clientName: job.clientName,
		clientPhoneNumber: job.clientPhoneNumber,
	};

	return jobObj;
};

const findEmptySchedule = async (
	earliestStartTime: string,
	latestStartTime: string,
	duration: number,
): Promise<number[][]> => {
	const response = await axios.get(
		`/api/shifts/findEmpty/${earliestStartTime}-${latestStartTime}-${duration}`,
	);
	const shiftId = response.data.map(
		({
			shiftId,
			cleanerName,
		}: {
			shiftId: string;
			cleanerName: string;
		}) => [parseInt(shiftId), cleanerName],
	);

	return shiftId;
};

const ShiftCard = ({
	shift,
	updateShiftJobs,
	setForce,
}: {
	shift: Shift;
	updateShiftJobs: (shiftId: number, job: Job, add: boolean) => Promise<void>;
	setForce: Dispatch<SetStateAction<number>>;
}) => {
	const jobIds = useMemo(() => shift.jobs, [shift.jobs]);

	const [jobs, setJobs] = useState<Job[]>([]);
	const [replacers, setReplacers] = useState<number[][][]>([]);

	const handleSearchReplacer = async (jobsToSearch = jobs) => {
		const fetched = await Promise.all(
			jobsToSearch.map((job) =>
				findEmptySchedule(
					formatTime(job.suitableStartTimes[0]),
					formatTime(job.suitableStartTimes[1]),
					job.duration,
				),
			),
		);
		setReplacers(fetched);
	};

	const handleShiftMove = async (shiftId: number, job: Job) => {
		// add job to the empty schedule
		await updateShiftJobs(shiftId, job, true);
		// remove job from self
		await updateShiftJobs(shift.shiftId, job, false);
		const remainingJobs = jobs.filter(
			(currentJob) => currentJob.jobId !== job.jobId,
		);
		setJobs(remainingJobs);
		setReplacers([]);
		setForce((force) => force + 1);

		await handleSearchReplacer(remainingJobs);
	};

	useEffect(() => {
		const fetchJobs = async () => {
			const fetchedJobs = await Promise.all(
				jobIds.map((jobId) => getJobById(jobId)),
			);
			setJobs(fetchedJobs.filter((job) => job !== null));
		};

		fetchJobs();
	}, [jobIds]);

	return (
		<div className={`shift-card ${shift.cleanerAvailable}`}>
			<h3>{shift.cleanerName}</h3>
			<div className="shift-card-info">
				<p>
					Käytettävyys: {shift.cleanerAvailable ? "Töissä" : "Poissa"}
				</p>
				<p>
					Alkaa:{" "}
					{shift.cleanerAvailable ? formatTime(shift.startTime) : ""}
				</p>
				<p>
					Päättyy:{" "}
					{shift.cleanerAvailable ? formatTime(shift.endTime) : ""}
				</p>
			</div>
			<div className="shift-card-jobs">
				{jobs.map((job, index) => {
					const durationHours = Math.floor(job.duration / 60);
					const durationMins = job.duration % 60;
					return (
						<div
							className="job-card"
							key={index}>
							<p>Palvelu: {job.serviceType}</p>
							<p>Asiakas: {job.clientName}</p>
							<p>Asiakkaan puh: {job.clientPhoneNumber}</p>
							<p>Osoite: {job.address}</p>
							<p>Kohteen koko: {job.size} m^2</p>
							<p>
								Arvioitu kesto: {durationHours} t{" "}
								{durationMins != 0 ? `${durationMins} min` : ""}
							</p>
							{shift.cleanerAvailable || replacers.length == 0 ? (
								<></>
							) : (
								<>
									<p>Valitse tuuraaja: </p>
									{replacers[index]?.map((replacer) => {
										return (
											<div
												className="job-card-replacer"
												key={replacer[0]}>
												<button
													onClick={() =>
														handleShiftMove(
															replacer[0],
															job,
														)
													}>
													{replacer[1]}
												</button>
											</div>
										);
									})}
								</>
							)}
						</div>
					);
				})}

				{shift.cleanerAvailable || shift.jobs.length == 0 ? (
					<></>
				) : (
					<div>
						<button onClick={() => handleSearchReplacer()}>
							Etsi tuuraajat
						</button>
					</div>
				)}
			</div>
		</div>
	);
};

export default ShiftCard;
