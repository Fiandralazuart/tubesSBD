import instance from "../lib/axios/instance";
import { CreateRumahDTO, Params, UpdateRumahDTO } from "../types/rumah";
import endpoint from "./endpoint";

// Untuk PENYEWA, backend hanya mengembalikan rumah dengan status_publikasi = TRUE
const rumahServices = {
	getAllRumah: (params: Params) =>
		instance.get(endpoint.RUMAH, {
			params,
		}),

	getOneRumah: (id: string) => instance.get(`${endpoint.RUMAH}/${id}`),

	createRumah: (payload: CreateRumahDTO) =>
		instance.post(endpoint.RUMAH, payload),

	updateRumah: (payload: UpdateRumahDTO, id: string) =>
		instance.put(`${endpoint.RUMAH}/${id}`, payload),

	deleteRumah: (id: string) =>
		instance.delete(`${endpoint.RUMAH}/${id}`),
};

export default rumahServices;
