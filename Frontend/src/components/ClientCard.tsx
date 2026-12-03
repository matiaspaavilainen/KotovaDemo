import type { Client } from "../types";

const ClientCard = ({ client }: { client: Client }) => {
	return (
		<div>
			<p>{client.clientName}</p>
		</div>
	);
};

export default ClientCard;
