import environment from "@/src/config/environment";
import axios from "axios";
import { getSession } from "next-auth/react";

const instance = axios.create({
	baseURL: environment.API_URL,
	headers: {
		"Content-Type": "application/json",
	},
	timeout: 60 * 1000,
});

instance.interceptors.request.use(
	async (request) => {
		if (request.url?.includes("/auth/login")) {
			return request;
		}

		try {
			const session = await getSession();

			const accessToken = session?.user?.accessToken;

			if (accessToken) {
				request.headers.Authorization = `Bearer ${accessToken}`;
			}
		} catch (error) {
			console.error("Failed to retrieve session:", error);
		}

		return request;
	},
	(error) => Promise.reject(error),
);

export default instance;
