import penggunaServices from "@/src/services/user.service";
import { UpdatePenggunaDTO, User } from "@/src/types/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

export const updateUserSchema = z.object({
	nama: z.string().trim().min(1, "Nama wajib diisi").max(100),
	surel: z.string().trim().email("Format email tidak valid"),
	no_telepon: z.string().trim().min(10, "Nomor telepon minimal 10 digit"),
	peran: z.enum(["ADMIN", "PEMILIK", "PENYEWA"]),
});

export type UpdateUserFormDTO = z.infer<typeof updateUserSchema>;

const useEditUserModal = (user: User | null, onSuccess: () => void) => {
	const queryClient = useQueryClient();

	const form = useForm<UpdateUserFormDTO>({
		resolver: zodResolver(updateUserSchema),
		defaultValues: {
			nama: "",
			surel: "",
			no_telepon: "",
			peran: "PENYEWA",
		},
	});

	useEffect(() => {
		if (user) {
			form.reset({
				nama: user.name,
				surel: user.email,
				no_telepon: user.phone,
				peran: user.role,
			});
		}
	}, [user, form]);

	const updateUser = useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: UpdatePenggunaDTO }) =>
			penggunaServices.updatePengguna(payload, id),

		onSuccess: () => {
			toast.success("User updated successfully");
			queryClient.invalidateQueries({ queryKey: ["users"] });
			onSuccess();
		},

		onError: (error: Error) => {
			toast.error(error.message);
		},
	});

	const handleUpdateUser = (data: UpdateUserFormDTO) => {
		if (!user) return;

		updateUser.mutate({
			id: user.id,
			payload: data,
		});
	};

	return {
		form,
		handleUpdateUser: form.handleSubmit(handleUpdateUser),
		isPendingUser: updateUser.isPending,
	};
};

export default useEditUserModal;
