import instance from "../lib/axios/instance";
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

};

export default authServices;
