import instance from "../lib/axios/instance";
import endpoint from "./endpoint";

const mediaServices = {
    uploadSingle: (file: File) => {
        const formData = new FormData();
        formData.append("file", file);

        return instance.post(`${endpoint.MEDIA}/upload-single`, formData);
    },

    uploadMultiple: (files: File[]) => {
        const formData = new FormData();

        files.forEach((file) => {
            formData.append("files", file);
        });

        return instance.post(`${endpoint.MEDIA}/upload-multiple`, formData);
    },

    remove: (publicId: string) =>
        instance.delete(`${endpoint.MEDIA}/remove`, {
            data: { publicId },
        }),
};

export default mediaServices;