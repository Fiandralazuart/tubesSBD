import axios from "axios";

// Ambil pesan error dari respons backend ({ meta: { message } })
export const getErrorMessage = (error: unknown, fallback: string) => {
	if (axios.isAxiosError(error)) {
		const message = error.response?.data?.meta?.message;

		if (typeof message === "string" && message) return message;
	}

	return fallback;
};

export const getErrorStatus = (error: unknown) =>
	axios.isAxiosError(error) ? error.response?.status : undefined;
