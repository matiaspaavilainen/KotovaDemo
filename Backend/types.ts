type Cleaner = {
	cleanerName: string;
	password: string;
	available: boolean;
};

type Client = {
	clientName: string;
	clientPhoneNumber: string;
};

type Job = {
	address: string;
	serviceType: string;
	size: number; //int m^2
	duration: number; //float
	suitableStartTimes: number[][]; //unix
	clientId: number;
};

type Shift = {
	cleanerId: number; //int
	date: number; //unix
	start_time: number; //float
	end_time: number; //float
	jobs: number[]; //ints
};

export type { Cleaner, Client, Job, Shift };
