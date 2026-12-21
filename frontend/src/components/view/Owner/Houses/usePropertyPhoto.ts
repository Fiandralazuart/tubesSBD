"use client";

import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { getErrorMessage } from "@/src/lib/error";
import { ownerMediaServices } from "../owner.service";

const MAX_SIZE = 10 * 1024 * 1024; // sesuai keterangan di InputFile

interface Photo {
	preview: string; // file lokal, agar tidak perlu mengubah next.config
	fileUrl: string; // alamat file di server
}

// Tabel `rumah` belum punya kolom foto, jadi hasil upload belum disimpan ke properti
const usePropertyPhoto = () => {
	const [photo, setPhoto] = useState<Photo | null>(null);

	const { mutate: uploadPhoto, isPending: isUploading } = useMutation({
		mutationFn: (file: File) => ownerMediaServices.uploadSingle(file),
		onSuccess: (response, file) => {
			// Foto lama yang diganti ikut dihapus dari server
			if (photo) {
				ownerMediaServices.remove(photo.fileUrl).catch(() => {});
			}

			setPhoto({
				preview: URL.createObjectURL(file),
				fileUrl: response.data.data.secure_url,
			});
		},
		onError: (error) => {
			toast.error(getErrorMessage(error, "Failed to upload photo"));
		},
	});

	const { mutate: removePhoto, isPending: isDeleting } = useMutation({
		mutationFn: (fileUrl: string) => ownerMediaServices.remove(fileUrl),
		onSuccess: () => setPhoto(null),
		onError: (error) => {
			toast.error(getErrorMessage(error, "Failed to remove photo"));
		},
	});

	const preview = photo?.preview;

	useEffect(
		() => () => {
			if (preview) URL.revokeObjectURL(preview);
		},
		[preview],
	);

	const upload = (files: FileList) => {
		const file = files[0];

		if (!file) return;

		// File yang di-drop tidak tersaring oleh atribut accept
		if (!file.type.startsWith("image/")) {
			toast.error("Only image files can be uploaded.");
			return;
		}

		if (file.size > MAX_SIZE) {
			toast.error("The photo must be 10MB or smaller.");
			return;
		}

		uploadPhoto(file);
	};

	return {
		preview,
		isUploading,
		isDeleting,
		upload,
		remove: () => {
			if (photo) removePhoto(photo.fileUrl);
		},
	};
};

export default usePropertyPhoto;
