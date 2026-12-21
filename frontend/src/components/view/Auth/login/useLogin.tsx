"use client";

import { signIn } from "next-auth/react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoginDTO } from "@/src/types/auth";

const loginSchema = z.object({
	surel: z.email("Please enter your valid email address"),
	password: z.string().min(8, "Password must be at least 8 characters"),
});

const useLogin = () => {
	const router = useRouter();
	const [visible, setVisible] = useState(false);

	const toggleVisible = () => setVisible((prev) => !prev);

	const loginServices = async (payload: LoginDTO) => {
		const result = await signIn("credentials", {
			surel: payload.surel,
			password: payload.password,
			redirect: false,
		});

		if (!result || result.error) {
			throw new Error("Incorrect email or password");
		}

		return result;
	};

	const {
		register,
		reset,
		handleSubmit,
		formState: { errors },
	} = useForm<LoginDTO>({
		resolver: zodResolver(loginSchema),
		defaultValues: {
			surel: "",
			password: "",
		},
	});

	const { mutate: mutateLogin, isPending: isPendingLogin } = useMutation({
		mutationFn: loginServices,

		onError: (error: Error) => {
			toast.error(error.message || "Failed to login");
		},

		onSuccess: async () => {
			toast.success("Signed in successfully");

			reset();

			const session = await import("next-auth/react").then(({ getSession }) =>
				getSession(),
			);

			const dashboardByRole = {
				ADMIN: "/admin/dashboard",
				PEMILIK: "/owner/dashboard",
				PENYEWA: "/tenant/dashboard",
			};

			const role = session?.user?.role;

			router.push(role ? dashboardByRole[role] : "/auth/login");

			router.refresh();
		},
	});

	const handleLogin = (data: LoginDTO) => mutateLogin(data);

	return {
		register,
		reset,
		handleSubmit,
		errors,
		isPendingLogin,
		handleLogin,
		visible,
		setVisible,
		toggleVisible,
	};
};

export default useLogin;
