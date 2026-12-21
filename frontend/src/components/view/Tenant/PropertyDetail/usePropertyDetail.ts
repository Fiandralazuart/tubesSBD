"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getErrorMessage, getErrorStatus } from "@/src/lib/error";
import { addDays, countNights, toDateInputValue } from "@/src/lib/format";
import rumahServices from "@/src/services/rumah.service";
import sewaServices from "@/src/services/sewa.service";
import { IRumah, Property } from "@/src/types/rumah";
import { CreateSewaDTO } from "@/src/types/sewa";

const usePropertyDetail = (id: string) => {
	const router = useRouter();

	const queryClient = useQueryClient();

	const getData = async (): Promise<Property> => {
		const result = await rumahServices.getOneRumah(id);

		const rumah = result.data.data as IRumah;

		return {
			id: String(rumah.id_rumah),
			name: rumah.nama_properti,
			city: rumah.kota,
			address: rumah.alamat,
			pricePerNight: Number(rumah.harga_per_malam),
			type: rumah.tipe,
			createdAt: rumah.dibuat_pada,
		};
	};

	const {
		data: property,
		isLoading,
		error,
		refetch,
	} = useQuery({
		queryKey: ["property", "detail", id],
		queryFn: getData,
		enabled: Boolean(id),
		retry: false,
	});

	const { mutateAsync: createRental, isPending: isPendingCreate } = useMutation(
		{
			mutationFn: async (payload: CreateSewaDTO) => {
				const result = await sewaServices.createSewa(payload);

				return result.data.data as { id_sewa: string | number };
			},
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: ["rental"] });
			},
		},
	);

	const [today] = useState(() => toDateInputValue(new Date()));
	const [startDate, setStartDate] = useState("");
	const [endDate, setEndDate] = useState("");

	const nights = countNights(startDate, endDate);
	const total = (property?.pricePerNight ?? 0) * nights;

	const minStart = today;
	const minEnd = addDays(startDate || today, 1);

	let dateError = "";

	if (startDate && startDate < today) {
		dateError = "Check-in date cannot be in the past.";
	} else if (startDate && endDate && endDate <= startDate) {
		dateError = "Check-out date must be after the check-in date.";
	}

	const canSubmit = Boolean(property) && nights > 0 && !dateError;

	const handleStartChange = (value: string) => {
		setStartDate(value);

		// Pastikan tanggal selesai selalu setelah tanggal mulai
		if (value && endDate && endDate <= value) {
			setEndDate("");
		}
	};

	const handleSubmit = async () => {
		if (!property || !canSubmit) return;

		try {
			const rental = await createRental({
				id_rumah: property.id,
				tanggal_mulai: startDate,
				tanggal_selesai: endDate,
			});

			toast.success("Rental request submitted. Waiting for owner approval.");

			router.push(`/tenant/history/${rental.id_sewa}`);
		} catch (err) {
			toast.error(
				getErrorMessage(
					err,
					"Failed to submit rental request. The property may already be booked for the selected dates.",
				),
			);
		}
	};

	return {
		property,
		isLoading,
		isNotFound: getErrorStatus(error) === 404,
		isError: Boolean(error),
		refetch,

		startDate,
		endDate,
		minStart,
		minEnd,
		handleStartChange,
		setEndDate,

		nights,
		total,
		dateError,
		canSubmit,
		isPendingCreate,
		handleSubmit,
	};
};

export default usePropertyDetail;
