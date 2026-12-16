"use client";


import useQueryParams from "@/src/components/hooks/useQueryParams";
import { socket } from "@/src/lib/socket";
import penggunaServices from "@/src/services/user.service";
import { IPengguna, User } from "@/src/types/user";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

const useUser = () => {
	const { page, limit, search } = useQueryParams();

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
	};
};

export default useUser;
