"use client";


import useQueryParams from "@/src/components/hooks/useQueryParams";
import { socket } from "@/src/lib/socket";
import penggunaServices from "@/src/services/user.service";
import { IPengguna, User } from "@/src/types/user";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/src/lib/error";
import { CreatePenggunaDTO, UpdatePenggunaDTO } from "@/src/types/user";

const useUser = () => {
	const { page, limit, search } = useQueryParams();
	const queryClient = useQueryClient();

	const getData = async () => {
		const result = await penggunaServices.getAllPengguna({
			page,
			limit,
			search,
		});

		const response = result.data.data;

		const dataUser: User[] = response.data.map((user: IPengguna) => ({
			id: user.id_pengguna,
			name: user.nama,
			email: user.surel,
			phone: user.no_telepon,
			role: user.peran,
			createdAt: user.dibuat_pada,
		}));

		return {
			data: dataUser,
			meta: response.meta,
		};
	};

	const {
		data,
		isLoading: isLoadingUser,
		isRefetching: isRefetchingUser,
		refetch: refetchUser,
	} = useQuery({
		queryKey: ["user", page, limit, search],
		queryFn: getData,
	});

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: ["user"] });

	const create = useMutation({
		mutationFn: (payload: CreatePenggunaDTO) =>
			penggunaServices.createPengguna(payload),
		onSuccess: () => {
			toast.success("User created");
			invalidate();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Failed to create user")),
	});

	const update = useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: UpdatePenggunaDTO }) =>
			penggunaServices.updatePengguna(payload, id),
		onSuccess: () => {
			toast.success("User updated");
			invalidate();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Failed to update user")),
	});

	const remove = useMutation({
		mutationFn: (id: string) => penggunaServices.deletePengguna(id),
		onSuccess: () => {
			toast.success("User deleted");
			invalidate();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Failed to delete user")),
	});

	useEffect(() => {
		socket.on("userCreated", refetchUser);
		socket.on("userUpdated", refetchUser);
		socket.on("userDeleted", refetchUser);

		return () => {
			socket.off("userCreated", refetchUser);
			socket.off("userUpdated", refetchUser);
			socket.off("userDeleted", refetchUser);
		};
	}, [refetchUser]);

	return {
		dataUser: data?.data ?? [],
		meta: data?.meta,
		isLoadingUser,
		isRefetchingUser,
		refetchUser,
		create,
		update,
		remove,
	};
};

export default useUser;
