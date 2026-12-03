import { useState } from "react";
import type { Cleaner } from "../types";
import axios from "axios";

const updateAvailability = async (
	available: boolean,
	cleanerId: number,
): Promise<boolean> => {
	const response = await axios.put(`/api/cleaners/${cleanerId}`, {
		available: available,
	});

	if (response.status == 201) return true;
	return false;
};

const CleanerCard = ({ cleaner }: { cleaner: Cleaner }) => {
	const [available, setAvailable] = useState(cleaner.available);

	const handleClick = () => {
		updateAvailability(!available, cleaner.cleanerId);
		setAvailable(!available);
	};
	return (
		<div className={`cleaner-card ${available}`}>
			<h3>{cleaner.cleanerName}</h3>
			<button onClick={handleClick}>
				{available ? "Töissä" : "Poissa"}
			</button>
		</div>
	);
};

export default CleanerCard;
