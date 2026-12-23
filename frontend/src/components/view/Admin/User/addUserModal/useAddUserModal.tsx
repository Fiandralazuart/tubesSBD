import penggunaServices from "@/src/services/user.service";
import { CreatePenggunaDTO } from "@/src/types/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

export const createUserSchema = z.object({
	nama: z.string().trim().min(1, "Nama wajib diisi").max(100),
	surel: z.string().trim().email("Format email tidak valid"),
	no_telepon: z.string().trim().min(10, "Nomor telepon minimal 10 digit"),
	kata_sandi: z.string().min(8, "Password minimal 8 karakter"),
	peran: z.enum(["ADMIN", "PEMILIK", "PENYEWA"]),
});

export type CreateUserFormDTO = z.infer<typeof createUserSchema>;

const useAddUserModal = () => {
	const queryClient = useQueryClient();

	const form = useForm<CreateUserFormDTO>({
		resolver: zodResolver(createUserSchema),
		defaultValues: {
			nama: "",
			surel: "",
			no_telepon: "",
			kata_sandi: "",
			peran: "PENYEWA",
		},
	});

	const createUser = useMutation({
		mutationFn: (payload: CreatePenggunaDTO) =>
			penggunaServices.createPengguna(payload),

		onSuccess: () => {
			toast.success("User created successfully");
			form.reset();
			queryClient.invalidateQueries({ queryKey: ["users"] });
		},

		onError: (error: Error) => {
			toast.error(error.message);
		},
	});

	const handleAddUser = (data: CreateUserFormDTO) => {
		createUser.mutate(data);
	};

	return {
		form,
		handleAddUser: form.handleSubmit(handleAddUser),
		isPendingUser: createUser.isPending,
		isSuccessUser: createUser.isSuccess,
		reset: form.reset,
	};
};

export default useAddUserModal;
