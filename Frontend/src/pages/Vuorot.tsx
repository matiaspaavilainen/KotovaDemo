import axios from "axios";
import type { Job, Shift } from "../types";
import { useEffect, useState } from "react";
import ShiftCard from "../components/ShiftCard";

const getShifts = async (): Promise<Shift[] | null> => {
	const response = await axios.get("/api/shifts");
	const shifts = response.data;
	if (shifts) {
		return shifts.map(
			(shift: {
				shiftId: string;
				date: string;
				startTime: string;
				endTime: string;
				jobs: string;
				cleanerName: string;
				available: string;
			}) => {
				const newShift: Shift = {
					shiftId: parseInt(shift.shiftId),
					date: parseInt(shift.date),
					startTime: parseInt(shift.startTime),
					endTime: parseInt(shift.endTime),
					jobs: JSON.parse(shift.jobs),
					cleanerName: shift.cleanerName,
					cleanerAvailable: Boolean(shift.available),
				};
				return newShift;
			},
		);
	}
	return null;
};

const putShiftJobs = async (
	shiftId: number,
	jobIds: number[],
	startTime: number,
	endTime: number,
): Promise<number> => {
	const response = await axios.put(`/api/shifts/${shiftId}`, {
		jobIds: jobIds,
		startTime: startTime,
		endTime: endTime,
	});

	return response.status;
};

const Vuorot = () => {
	const [shifts, setShifts] = useState<Shift[]>([]);
	// just to force fetching the shifts again after update, probably not the best solution
	const [force, setForce] = useState(0);

	useEffect(() => {
		getShifts().then((shifts) => {
			if (shifts) {
				setShifts(shifts);
			}
		});
	}, [setShifts, force]);

	const updateShiftJobs = async (shiftId: number, job: Job, add: boolean) => {
		const jobId = job.jobId;

		const shiftToUpdate = shifts.filter(
			(shift) => shift.shiftId == shiftId,
		)[0];

		const jobsToUpdate = shiftToUpdate.jobs;

		let updatedJobs: number[];

		if (add) {
			jobsToUpdate.push(jobId);
			updatedJobs = jobsToUpdate.toSorted();
		} else {
			updatedJobs = jobsToUpdate.filter((job) => job != jobId);
		}

		const durationAndBreak = job.duration * 60 * 1000 + 30 * 60 * 1000;

		const beforeShift =
			shiftToUpdate.startTime - durationAndBreak >=
				job.suitableStartTimes[0] &&
			shiftToUpdate.startTime - durationAndBreak <=
				job.suitableStartTimes[1];

		let startTime = shiftToUpdate.startTime;
		let endTime = shiftToUpdate.endTime;

		if (beforeShift) {
			startTime = shiftToUpdate.startTime - durationAndBreak;
		} else {
			endTime = shiftToUpdate.endTime + durationAndBreak;
		}

		await putShiftJobs(shiftId, updatedJobs, startTime, endTime);
	};

	return (
		<div id="shift-container">
			{shifts.map((shift) => (
				<ShiftCard
					shift={shift}
					updateShiftJobs={updateShiftJobs}
					setForce={setForce}
					key={shift.shiftId}
				/>
			))}
		</div>
	);
};

export default Vuorot;
