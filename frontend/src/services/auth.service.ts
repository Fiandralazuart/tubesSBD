import instance from "../lib/axios/instance";
import { RegisterDTO } from "../types/auth";
import endpoint from "./endpoint";

interface LoginDTO {
	surel: string;
	password: string;
}

const authServices = {
	login: (payload: LoginDTO) =>
		instance.post(endpoint.LOGIN, {
			surel: payload.surel,
			kata_sandi: payload.password,
		}),

	register: (payload: RegisterDTO) =>
		instance.post(endpoint.REGISTER, {
			nama: payload.nama,
			surel: payload.surel,
			kata_sandi: payload.password,
			no_telepon: payload.no_telepon,
			peran: payload.peran,
		}),
};

export default authServices;
