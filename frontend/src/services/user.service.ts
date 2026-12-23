import instance from "../lib/axios/instance";
import {
	ChangePasswordDTO,
	CreatePenggunaDTO,
	Params,
	UpdatePenggunaDTO,
} from "../types/user";
import endpoint from "./endpoint";

const penggunaServices = {
	getAllPengguna: (params: Params) =>
		instance.get(endpoint.PENGGUNA, {
			params,
		}),

	createPengguna: (payload: CreatePenggunaDTO) =>
		instance.post(endpoint.PENGGUNA, payload),

	getOnePengguna: (id: string) => instance.get(`${endpoint.PENGGUNA}/${id}`),
	getAboutMe: () => instance.get(`auth/aboutMe`),

	updatePengguna: (payload: UpdatePenggunaDTO, id: string) =>
		instance.put(`${endpoint.PENGGUNA}/${id}`, payload),

	deletePengguna: (id: string) => instance.delete(`${endpoint.PENGGUNA}/${id}`),

	// NOTE: endpoint ini belum tersedia di backend
	changePassword: (payload: ChangePasswordDTO, id: string) =>
		instance.put(`${endpoint.PENGGUNA}/${id}/password`, payload),
};

export default penggunaServices;
