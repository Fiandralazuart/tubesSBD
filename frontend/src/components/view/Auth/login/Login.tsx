"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
	Eye,
	EyeOff,
	Loader2,
	ArrowRight,
	ShieldCheck,
	Building2,
	Zap,
} from "lucide-react";

import useLogin from "./useLogin";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const LoginView = () => {
	const {
		register,
		handleSubmit,
		isPendingLogin,
		errors,
		handleLogin,
		visible,
		setVisible,
	} = useLogin();

	const router = useRouter();

	return (
		<main className="flex min-h-screen bg-slate-50">
			{/* Left Side - Branding */}
			<section className="relative hidden w-1/2 overflow-hidden bg-[#101B3C] lg:flex">
				<div className="absolute inset-0 bg-gradient-to-br from-[#101B3C] via-[#172C59] to-[#254D91]" />

				<div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-400/10 blur-3xl" />
				<div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl" />

				<div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
					<div className="flex items-center gap-3">
						<div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
							<Image
								src="/images/logo.png"
								alt="FlexSpace Logo"
								width={32}
								height={32}
							/>
						</div>

						<span className="text-2xl font-bold tracking-tight text-white">
							FlexSpace
						</span>
					</div>

					<div className="max-w-xl space-y-7">
						<div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-blue-100">
							<span className="h-2 w-2 rounded-full bg-emerald-400" />
							Smart Space Management
						</div>

						<div className="space-y-4">
							<h1 className="text-4xl font-bold leading-tight text-white xl:text-5xl">
								Manage your space.
								<br />
								<span className="text-blue-300">Simplify your work.</span>
							</h1>

							<p className="max-w-lg text-base leading-8 text-blue-100/70 xl:text-lg">
								A smarter way to manage your spaces, monitor facilities, and
								organize your workspace in one integrated platform.
							</p>
						</div>

						<div className="grid grid-cols-3 gap-3 pt-4">
							<div className="rounded-2xl border border-white/10 bg-white/5 p-4">
								<Building2 className="mb-3 h-6 w-6 text-blue-300" />
								<p className="text-sm font-semibold text-white">Space</p>
								<p className="mt-1 text-xs text-blue-100/60">Management</p>
							</div>

							<div className="rounded-2xl border border-white/10 bg-white/5 p-4">
								<Zap className="mb-3 h-6 w-6 text-cyan-300" />
								<p className="text-sm font-semibold text-white">Smart</p>
								<p className="mt-1 text-xs text-blue-100/60">Monitoring</p>
							</div>

							<div className="rounded-2xl border border-white/10 bg-white/5 p-4">
								<ShieldCheck className="mb-3 h-6 w-6 text-emerald-300" />
								<p className="text-sm font-semibold text-white">Secure</p>
								<p className="mt-1 text-xs text-blue-100/60">Access</p>
							</div>
						</div>
					</div>

					<p className="text-sm text-blue-100/40">
						© 2026 FlexSpace. All rights reserved.
					</p>
				</div>
			</section>

			{/* Right Side - Login Form */}
			{/* Right Side - Login Form */}
			<section className="flex min-h-screen w-full items-center justify-center bg-[#F8FAFC] px-5 py-12 sm:px-8 lg:w-1/2">
				<div className="w-full max-w-[440px] space-y-8">
					{/* Mobile Branding */}
					<div className="flex items-center gap-3 lg:hidden">
						<Image
							src="/images/logo.png"
							alt="FlexSpace Logo"
							width={42}
							height={42}
						/>

						<span className="text-2xl font-bold tracking-tight text-slate-900">
							FlexSpace
						</span>
					</div>

					{/* Heading */}
					<div className="space-y-3">
						<div className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1">
							<span className="text-xs font-bold uppercase tracking-wider text-blue-600">
								Welcome Back
							</span>
						</div>

						<h2 className="text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-[38px]">
							Sign in to your account
						</h2>

						<p className="max-w-sm text-sm leading-6 text-slate-500 sm:text-base">
							Enter your account details to access your FlexSpace dashboard.
						</p>
					</div>

					{/* Login Card */}
					<Card className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
						<CardHeader className="space-y-2 px-6 pb-5 pt-6 sm:px-8 sm:pt-8">
							<CardTitle className="text-xl font-bold text-slate-900">
								Account Login
							</CardTitle>

							<CardDescription className="text-sm text-slate-500">
								Use your registered email and password.
							</CardDescription>
						</CardHeader>

						<CardContent className="px-6 pb-7 sm:px-8 sm:pb-8">
							<form onSubmit={handleSubmit(handleLogin)} className="space-y-5">
								{/* Email */}
								<div className="space-y-2">
									<Label
										htmlFor="surel"
										className="text-sm font-semibold text-slate-700"
									>
										Email Address
									</Label>

									<Input
										id="surel"
										type="email"
										placeholder="you@example.com"
										autoComplete="email"
										{...register("surel")}
										className="h-12 rounded-xl border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 transition-all placeholder:text-slate-400 focus-visible:border-blue-500 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-blue-100"
									/>

									{errors.surel && (
										<p className="text-xs font-medium text-red-500">
											{errors.surel.message}
										</p>
									)}
								</div>

								{/* Password */}
								<div className="space-y-2">
									<div className="flex items-center justify-between">
										<Label
											htmlFor="password"
											className="text-sm font-semibold text-slate-700"
										>
											Password
										</Label>

										<button
											type="button"
											onClick={() => router.push("/auth/forgot-password")}
											className="text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700"
										>
											Forgot password?
										</button>
									</div>

									<div className="relative">
										<Input
											id="password"
											type={visible ? "text" : "password"}
											placeholder="Enter your password"
											autoComplete="current-password"
											{...register("password")}
											className="h-12 rounded-xl border-slate-200 bg-slate-50 px-4 pr-12 text-sm text-slate-900 transition-all placeholder:text-slate-400 focus-visible:border-blue-500 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-blue-100"
										/>

										<button
											type="button"
											onClick={() => setVisible(!visible)}
											aria-label={visible ? "Hide password" : "Show password"}
											className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600"
										>
											{visible ? (
												<EyeOff className="h-5 w-5" />
											) : (
												<Eye className="h-5 w-5" />
											)}
										</button>
									</div>

									{errors.password && (
										<p className="text-xs font-medium text-red-500">
											{errors.password.message}
										</p>
									)}
								</div>

								{/* Submit */}
								<Button
									type="submit"
									disabled={isPendingLogin}
									className="h-12 w-full rounded-xl bg-[#315ECA] text-sm font-semibold text-white shadow-md shadow-blue-900/10 transition-all hover:bg-[#264EAE] hover:shadow-lg disabled:opacity-70"
								>
									{isPendingLogin ? (
										<>
											<Loader2 className="mr-2 h-4 w-4 animate-spin" />
											Signing in...
										</>
									) : (
										<>
											Sign In
											<ArrowRight className="ml-2 h-4 w-4" />
										</>
									)}
								</Button>

								{/* Divider */}
								<div className="flex items-center gap-3 py-1">
									<div className="h-px flex-1 bg-slate-200" />
									<span className="shrink-0 text-xs text-slate-400">
										Secure authentication
									</span>
									<div className="h-px flex-1 bg-slate-200" />
								</div>

								{/* Register */}
								<p className="text-center text-sm text-slate-500">
									Don&apos;t have an account?{" "}
									<button
										type="button"
										onClick={() => router.push("/auth/register")}
										className="font-semibold text-blue-600 transition-colors hover:text-blue-700"
									>
										Create an account
									</button>
								</p>
							</form>
						</CardContent>
					</Card>

					{/* Footer */}
					<p className="text-center text-xs leading-5 text-slate-400">
						By signing in, you agree to use FlexSpace responsibly.
					</p>
				</div>
			</section>
		</main>
	);
};

export default LoginView;
