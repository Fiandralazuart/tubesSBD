import type { Metadata } from "next";
import RegisterView from "@/src/components/view/Auth/register";

export const metadata: Metadata = {
	title: "Create an account",
};

export default function RegisterPage() {
	return <RegisterView />;
}
