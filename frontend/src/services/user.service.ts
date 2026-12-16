import instance from "../lib/axios/instance";
import { CreatePenggunaDTO, Params, UpdatePenggunaDTO } from "../types/user";
import endpoint from "./endpoint";

const penggunaServices = {
	getAllPengguna: (params: Params) =>
		instance.get(endpoint.PENGGUNA, {
			params,
		}),

	createPengguna: (payload: CreatePenggunaDTO) =>
		instance.post(endpoint.PENGGUNA, payload),

	getOnePengguna: (id: string) => instance.get(`${endpoint.PENGGUNA}/${id}`),

	updatePengguna: (payload: UpdatePenggunaDTO, id: string) =>
		instance.put(`${endpoint.PENGGUNA}/${id}`, payload),

	deletePengguna: (id: string) => instance.delete(`${endpoint.PENGGUNA}/${id}`),
};

export default penggunaServices;
