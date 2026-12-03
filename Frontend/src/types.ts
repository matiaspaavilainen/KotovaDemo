type Cleaner = {
	cleanerId: number;
	cleanerName: string;
	available: boolean;
};

type Client = {
	clientName: string;
	clientPhoneNumber: string;
};

type Job = {
	jobId: number;
	address: string;
	serviceType: string;
	size: number; //int m^2
	duration: number; //float
	suitableStartTimes: number[]; //unix
	clientName: string;
	clientPhoneNumber: string;
};

type Shift = {
	shiftId: number;
	date: number; //unix
	startTime: number; //float
	endTime: number; //float
	jobs: number[]; //ints
	cleanerName: string;
	cleanerAvailable: boolean;
};

export type { Cleaner, Client, Job, Shift };
