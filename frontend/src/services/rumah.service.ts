import instance from "../lib/axios/instance";
import { Params } from "../types/rumah";
import endpoint from "./endpoint";

// Untuk PENYEWA, backend hanya mengembalikan rumah dengan status_publikasi = TRUE
const rumahServices = {
	getAllRumah: (params: Params) =>
		instance.get(endpoint.RUMAH, {
			params,
		}),

	getOneRumah: (id: string) => instance.get(`${endpoint.RUMAH}/${id}`),
};

export default rumahServices;
