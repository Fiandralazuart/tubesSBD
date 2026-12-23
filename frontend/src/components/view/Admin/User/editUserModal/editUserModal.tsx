import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { User } from "@/src/types/user";
import useEditUserModal from "./useEditUserModal";

interface EditUserModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	user: User | null;
}

const EditUserModal = ({ open, onOpenChange, user }: EditUserModalProps) => {
	const { form, handleUpdateUser, isPendingUser } = useEditUserModal(user, () =>
		onOpenChange(false),
	);

	return (
		<Dialog
			open={open}
			onOpenChange={(value) => {
				onOpenChange(value);

				if (!value) {
					form.reset();
				}
			}}
		>
			<DialogContent className="sm:max-w-[500px]">
				<DialogHeader>
					<DialogTitle>Edit User</DialogTitle>
					<DialogDescription>
						Update user account information.
					</DialogDescription>
				</DialogHeader>

				<Form {...form}>
					<form onSubmit={handleUpdateUser} className="space-y-4">
						<FormField
							control={form.control}
							name="nama"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Full Name</FormLabel>
									<FormControl>
										<Input placeholder="Enter full name" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="surel"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Email</FormLabel>
									<FormControl>
										<Input
											type="email"
											placeholder="example@email.com"
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="no_telepon"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Phone Number</FormLabel>
									<FormControl>
										<Input type="tel" placeholder="08xxxxxxxxxx" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="peran"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Role</FormLabel>
									<Select onValueChange={field.onChange} value={field.value}>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="Select role" />
											</SelectTrigger>
										</FormControl>

										<SelectContent>
											<SelectItem value="ADMIN">Admin</SelectItem>
											<SelectItem value="PEMILIK">Pemilik</SelectItem>
											<SelectItem value="PENYEWA">Penyewa</SelectItem>
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="flex justify-end gap-2 pt-2">
							<Button
								type="button"
								variant="outline"
								onClick={() => onOpenChange(false)}
								disabled={isPendingUser}
							>
								Cancel
							</Button>

							<Button type="submit" disabled={isPendingUser || !user}>
								{isPendingUser ? "Updating..." : "Save Changes"}
							</Button>
						</div>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
};

export default EditUserModal;
