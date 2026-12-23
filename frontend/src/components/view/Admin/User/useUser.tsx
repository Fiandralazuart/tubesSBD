import penggunaServices from "@/src/services/user.service";
import {
	IPengguna,
	User,
	Params,
	CreatePenggunaDTO,
	UpdatePenggunaDTO,
} from "@/src/types/user";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const mapPenggunaToUser = (pengguna: IPengguna): User => ({
	id: String(pengguna.id_pengguna),
	name: pengguna.nama,
	email: pengguna.surel,
	phone: pengguna.no_telepon,
	role: pengguna.peran,
	createdAt: pengguna.dibuat_pada,
});

const useUser = (params: Params) => {
	const queryClient = useQueryClient();

	const { data, isLoading: isLoadingUser } = useQuery({
		queryKey: ["users", params],
		queryFn: () => penggunaServices.getAllPengguna(params),
	});

	const responseData = data?.data?.data;

	const dataUser: User[] = Array.isArray(responseData?.data)
		? responseData.data.map(mapPenggunaToUser)
		: [];

	const meta = responseData?.meta;

	const create = useMutation({
		mutationFn: (payload: CreatePenggunaDTO) =>
			penggunaServices.createPengguna(payload),
		onSuccess: () => {
			toast.success("User created successfully");
			queryClient.invalidateQueries({ queryKey: ["users"] });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});

	const update = useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: UpdatePenggunaDTO }) =>
			penggunaServices.updatePengguna(payload, id),
		onSuccess: () => {
			toast.success("User updated successfully");
			queryClient.invalidateQueries({ queryKey: ["users"] });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});

	const remove = useMutation({
		mutationFn: (id: string) => penggunaServices.deletePengguna(id),
		onSuccess: () => {
			toast.success("User deleted successfully");
			queryClient.invalidateQueries({ queryKey: ["users"] });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});

	return {
		dataUser,
		meta,
		isLoadingUser,
		create,
		update,
		remove,
	};
};

export default useUser;
