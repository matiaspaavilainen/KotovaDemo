import express, { type Request, type Response } from "express";
import {
	createClient,
	getClientById,
	getClientByName,
	getClients,
} from "../data/queries.js";

const clientsRouter = express.Router();

clientsRouter.get("/", (_req: Request, res: Response) => {
	const clients = getClients.all();
	return res.status(200).json(
		clients.map(({ client_id, client_name, client_phonenumber }) => ({
			clientId: client_id,
			clientName: client_name,
			clientPhoneNumber: client_phonenumber,
		})),
	);
});

clientsRouter.post("/", async (req: Request, res: Response) => {
	const { clientName, clientPhoneNumber } = req.body;
	if (!clientName || !clientPhoneNumber) {
		return res.status(400).json({ error: "Missing required property" });
	}

	const newClient = createClient.get(clientName, clientPhoneNumber);

	if (!newClient) {
		return res.status(400).json({ error: "Failed to create client" });
	}

	return res.status(201).json({
		clientId: newClient!.client_id,
		clientName: newClient!.client_name,
		clientPhoneNumber: newClient!.client_phonenumber,
	});
});

clientsRouter.get(
	"/:clientIdent",
	(req: Request<{ clientIdent: string }>, res: Response) => {
		const clientIdent = req.params.clientIdent;

		if (isNaN(Number(clientIdent))) {
			const client = getClientByName.get(clientIdent);

			if (!client) {
				return res.status(404).json({ error: "Client not found" });
			}

			return res.status(200).json({
				clientId: client.client_id,
				clientName: client.client_name,
				clientPhoneNumber: client.client_phonenumber,
			});
		}

		const client = getClientById.get(parseInt(clientIdent));

		if (!client) {
			return res.status(404).json({ error: "Client not found" });
		}

		return res.status(200).json({
			clientId: client.client_id,
			clientName: client.client_name,
			clientPhoneNumber: client.client_phonenumber,
		});
	},
);

export default clientsRouter;
