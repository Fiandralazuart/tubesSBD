import instance from "@/src/lib/axios/instance";
import endpoint from "@/src/services/endpoint";
import { PropertyDTO } from "./owner.types";

const ownerPropertyServices = {
	create: (payload: PropertyDTO) => instance.post(endpoint.RUMAH, payload),

	update: (id: string, payload: Partial<PropertyDTO>) =>
		instance.put(`${endpoint.RUMAH}/${id}`, payload),

	remove: (id: string) => instance.delete(`${endpoint.RUMAH}/${id}`),
};

export default ownerPropertyServices;

// Dipakai menggantikan mediaServices dari services/media.service.ts karena:
// - instance axios default-nya "application/json", sehingga FormData terkirim sebagai JSON
// - backend menghapus file berdasarkan `fileUrl`, bukan `publicId`
export const ownerMediaServices = {
	uploadSingle: (file: File) => {
		const formData = new FormData();
		formData.append("file", file);

		return instance.post(`${endpoint.MEDIA}/upload-single`, formData, {
			headers: { "Content-Type": "multipart/form-data" },
		});
	},

	remove: (fileUrl: string) =>
		instance.delete(`${endpoint.MEDIA}/remove`, { data: { fileUrl } }),
};
