"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";

import useHydratedSession from "@/src/components/hooks/useHydratedSession";
import { getErrorMessage } from "@/src/lib/error";
import penggunaServices from "@/src/services/user.service";
import { IPengguna } from "@/src/types/user";

export type ProfileTab = "personal" | "security" | "notifications";

const profileSchema = z.object({
	nama: z
		.string()
		.trim()
		.min(1, "Full name is required")
		.max(100, "Full name must be at most 100 characters"),
	surel: z
		.email("Please enter a valid email address")
		.max(150, "Email must be at most 150 characters"),
	no_telepon: z
		.string()
		.trim()
		.min(10, "Phone number must be at least 10 characters")
		.max(20, "Phone number must be at most 20 characters"),
	alamat: z.string(),
});

const passwordSchema = z
	.object({
		current: z.string().min(1, "Current password is required"),
		next: z
			.string()
			.min(8, "New password must be at least 8 characters")
			.max(255, "New password is too long"),
		confirm: z.string().min(1, "Please confirm your new password"),
	})
	.refine((data) => data.next === data.confirm, {
		message: "Passwords do not match",
		path: ["confirm"],
	})
	.refine((data) => data.next !== data.current, {
		message: "New password must be different from the current password",
		path: ["next"],
	});

export type ProfileForm = z.infer<typeof profileSchema>;
export type PasswordForm = z.infer<typeof passwordSchema>;

const useProfile = () => {
	const { data: session, update: updateSession } = useHydratedSession();
	const queryClient = useQueryClient();

	const [tab, setTab] = useState<ProfileTab>("personal");

	const userId = session?.user?.id;

	// NOTE: GET /pengguna/:id saat ini hanya dapat diakses ADMIN di backend.
	// Jika ditolak, form diisi dari data sesi (nama & email).
	const {
		data: profile,
		isLoading,
		isError: isProfileError,
	} = useQuery({
		queryKey: ["profile", userId],
		queryFn: async (): Promise<IPengguna> => {
			const result = await penggunaServices.getOnePengguna(userId as string);

			return result.data.data as IPengguna;
		},
		enabled: Boolean(userId),
		retry: false,
	});

	const profileValues: ProfileForm = {
		nama: profile?.nama ?? session?.user?.name ?? "",
		surel: profile?.surel ?? session?.user?.email ?? "",
		no_telepon: profile?.no_telepon ?? "",
		alamat: profile?.alamat ?? "",
	};

	const profileForm = useForm<ProfileForm>({
		resolver: zodResolver(profileSchema),
		values: profileValues,
	});

	const { mutate: mutateProfile, isPending: isPendingProfile } = useMutation({
		mutationFn: async (data: ProfileForm) =>
			penggunaServices.updatePengguna(
				{
					nama: data.nama,
					surel: data.surel,
					no_telepon: data.no_telepon,
					alamat: data.alamat.trim() || null,
				},
				userId as string,
			),
		onSuccess: async (_result, data) => {
			toast.success("Your profile has been updated.");

			queryClient.invalidateQueries({ queryKey: ["profile"] });

			await updateSession({ name: data.nama, email: data.surel });
		},
		onError: (error) => {
			toast.error(getErrorMessage(error, "Failed to update profile"));
		},
	});

	const passwordForm = useForm<PasswordForm>({
		resolver: zodResolver(passwordSchema),
		defaultValues: { current: "", next: "", confirm: "" },
	});

	const { mutate: mutatePassword, isPending: isPendingPassword } = useMutation({
		mutationFn: async (data: PasswordForm) =>
			penggunaServices.changePassword(
				{ kata_sandi_lama: data.current, kata_sandi_baru: data.next },
				userId as string,
			),
		onSuccess: () => {
			toast.success("Your password has been updated.");
			passwordForm.reset();
		},
		onError: (error) => {
			toast.error(getErrorMessage(error, "Failed to update password"));
		},
	});

	return {
		tab,
		setTab,

		userName: profileValues.nama || "Tenant",
		isLoading,
		isProfileError,

		profileForm,
		isPendingProfile,
		handleSaveProfile: profileForm.handleSubmit((data) => mutateProfile(data)),
		handleCancelProfile: () => profileForm.reset(profileValues),

		passwordForm,
		isPendingPassword,
		handleChangePassword: passwordForm.handleSubmit((data) =>
			mutatePassword(data),
		),
	};
};

export default useProfile;
