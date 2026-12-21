import instance from "../lib/axios/instance";
import { Params } from "../types/rumah";
import { CreateSewaDTO, UpdateSewaDTO } from "../types/sewa";
import endpoint from "./endpoint";

// Untuk PENYEWA, backend hanya mengembalikan sewa milik penyewa tersebut
const sewaServices = {
	getAllSewa: (params: Params) =>
		instance.get(endpoint.SEWA, {
			params,
		}),

	getOneSewa: (id: string) => instance.get(`${endpoint.SEWA}/${id}`),

	// Penyewa mengajukan sewa (status awal: MENUNGGU)
	createSewa: (payload: CreateSewaDTO) => instance.post(endpoint.SEWA, payload),

	// Penyewa hanya dapat mengubah status menjadi DIBATALKAN (saat MENUNGGU)
	updateSewa: (payload: UpdateSewaDTO, id: string) =>
		instance.put(`${endpoint.SEWA}/${id}`, payload),

	deleteSewa: (id: string) =>
		instance.delete(`${endpoint.SEWA}/${id}`),
};

export default sewaServices;
