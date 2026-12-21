"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { getErrorMessage } from "@/src/lib/error";
import authServices from "@/src/services/auth.service";
import { RegisterDTO } from "@/src/types/auth";

const registerSchema = z.object({
	nama: z
		.string()
		.trim()
		.min(1, "Full name is required")
		.max(100, "Full name must be at most 100 characters"),
	surel: z
		.email("Please enter a valid email address")
		.max(150, "Email must be at most 150 characters"),
	password: z
		.string()
		.min(8, "Password must be at least 8 characters")
		.max(255, "Password is too long"),
	no_telepon: z
		.string()
		.trim()
		.min(10, "Phone number must be at least 10 characters")
		.max(20, "Phone number must be at most 20 characters"),
	peran: z.enum(["PEMILIK", "PENYEWA"]),
});

const useRegister = () => {
	const router = useRouter();
	const [role, setRoleState] = useState<RegisterDTO["peran"]>("PENYEWA");

	const {
		register,
		handleSubmit,
		reset,
		setValue,
		formState: { errors },
	} = useForm<RegisterDTO>({
		resolver: zodResolver(registerSchema),
		defaultValues: {
			nama: "",
			surel: "",
			password: "",
			no_telepon: "",
			peran: "PENYEWA",
		},
	});

	const { mutate: mutateRegister, isPending: isPendingRegister } = useMutation({
		mutationFn: authServices.register,
		onSuccess: () => {
			toast.success("Account created successfully");
			reset();
			setRoleState("PENYEWA");
			router.push("/auth/login");
		},
		onError: (error) => {
			toast.error(getErrorMessage(error, "Failed to create account"));
		},
	});

	const handleRegister = handleSubmit((data) => mutateRegister(data));

	return {
		register,
		handleRegister,
		errors,
		isPendingRegister,
		role,
		setRole: (value: RegisterDTO["peran"]) => {
			setRoleState(value);
			setValue("peran", value, { shouldValidate: true });
		},
	};
};

export default useRegister;
