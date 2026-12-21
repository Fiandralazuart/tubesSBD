import instance from "../lib/axios/instance";
import endpoint from "./endpoint";

const backupServices = {
	getAll: () => instance.get(endpoint.BACKUPS),
	create: () => instance.post(endpoint.BACKUPS),
	restore: (id: number, confirmation: string) =>
		instance.post(`${endpoint.BACKUPS}/${id}/restore`, { confirmation }),
	delete: (id: number) => instance.delete(`${endpoint.BACKUPS}/${id}`),
};

export default backupServices;
