import penggunaServices from "@/src/services/user.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const useDeleteUserModal = () => {
	const queryClient = useQueryClient();

	const deleteUser = useMutation({
		mutationFn: (id: string) => penggunaServices.deletePengguna(id),

		onSuccess: () => {
			toast.success("User deleted successfully");
			queryClient.invalidateQueries({ queryKey: ["users"] });
		},

		onError: (error: Error) => {
			toast.error(error.message);
		},
	});

	const handleDeleteUser = (id: string) => {
		deleteUser.mutate(id);
	};

	return {
		handleDeleteUser,
		isPendingDeleteUser: deleteUser.isPending,
		isSuccessDeleteUser: deleteUser.isSuccess,
	};
};

export default useDeleteUserModal;
