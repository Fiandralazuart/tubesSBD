import LoginView from "@/src/components/view/Auth/login";
import { Metadata } from "next";

export const metadata: Metadata = {
	title: "Login",
};

export default function Login() {
	return <LoginView />;
}
