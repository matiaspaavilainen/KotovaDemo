import axios from "axios";
import type { Cleaner } from "../types";
import { useEffect, useState } from "react";
import CleanerCard from "../components/CleanerCard";

const getCleaners = async (): Promise<Cleaner[] | null> => {
	const response = await axios.get("/api/cleaners");
	const data = response.data;
	if (!data) return null;

	return data.map(
		(cleaner: {
			cleanerId: string;
			cleanerName: string;
			available: string;
		}) => {
			const cleanerObj: Cleaner = {
				cleanerId: parseInt(cleaner.cleanerId),
				cleanerName: cleaner.cleanerName,
				available: Boolean(cleaner.available),
			};

			return cleanerObj;
		},
	);
};

const Siivoojat = () => {
	const [cleaners, setCleaners] = useState<Cleaner[]>([]);

	useEffect(() => {
		getCleaners().then((cleaners) => {
			if (cleaners) setCleaners(cleaners);
		});
	}, []);

	return (
		<div id="cleaner-container">
			{cleaners.map((cleaner, index) => (
				<CleanerCard
					cleaner={cleaner}
					key={index}
				/>
			))}
		</div>
	);
};

export default Siivoojat;
