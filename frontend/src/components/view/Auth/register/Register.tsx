"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowUpRight, House } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AccountRole = "PENYEWA" | "PEMILIK";

const RegisterView = () => {
	const router = useRouter();
	const [role, setRole] = useState<AccountRole>("PENYEWA");

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
	};

	return (
		<main className="min-h-screen bg-[#f1f1f6] p-3 sm:p-5 lg:p-8">
			<div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-[1440px] overflow-hidden rounded-[28px] bg-white p-3 shadow-sm lg:grid-cols-[1.65fr_.96fr] lg:p-4 xl:grid-cols-[1.1fr_.96fr]">
				<section className="flex items-center justify-center px-5 py-8 sm:px-10 lg:items-start lg:justify-start lg:px-12 lg:py-8 lg:pt-5">
					<div className="w-full max-w-[620px]">
						<div className="mb-10 flex items-center gap-2.5">
							<span className="flex size-9 items-center justify-center rounded-xl bg-[#2158f5] text-white">
								<House size={22} />
							</span>
							<span className="text-[22px] font-extrabold tracking-tight text-[#101114]">
								RentHouse
							</span>
						</div>

						<div className="mb-6">
							<p className="mb-0 text-[11px] font-bold uppercase tracking-wide text-[#2158f5]">
								Create your account
							</p>
							<h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-[#101114] sm:text-5xl">
								Start with RentHouse.
							</h1>
							<p className="mt-3 text-sm text-[#666875] sm:text-base">
								Create a tenant or owner account for the RentHouse
								workspace.
							</p>
						</div>

						<form onSubmit={handleSubmit} className="space-y-4">
							<div className="space-y-1.5">
								<Label htmlFor="name">Full name</Label>
								<Input
									id="name"
									name="name"
									autoComplete="name"
									placeholder="Your full name"
									required
									className="h-[43px] rounded-xl border-0 bg-[#f3f3f6] px-3 text-sm shadow-none"
								/>
							</div>

							<div className="grid gap-4 sm:grid-cols-2">
								<div className="space-y-1.5">
									<Label htmlFor="email">Email address</Label>
									<Input
										id="email"
										name="email"
										type="email"
										autoComplete="email"
										placeholder="you@example.com"
										required
										className="h-[43px] rounded-xl border-0 bg-[#f3f3f6] px-3 text-sm shadow-none"
									/>
								</div>
								<div className="space-y-1.5">
									<Label htmlFor="phone">Phone number</Label>
									<Input
										id="phone"
										name="phone"
										type="tel"
										autoComplete="tel"
										placeholder="081234567890"
										required
										className="h-[43px] rounded-xl border-0 bg-[#f3f3f6] px-3 text-sm shadow-none"
									/>
								</div>
							</div>

							<div className="space-y-1.5">
								<Label htmlFor="password">Password</Label>
								<Input
									id="password"
									name="password"
									type="password"
									autoComplete="new-password"
									minLength={8}
									placeholder="Minimum 8 characters"
									required
									className="h-[43px] rounded-xl border-0 bg-[#f3f3f6] px-3 text-sm shadow-none"
								/>
							</div>

							<div className="space-y-2">
								<Label>Account type</Label>
								<div className="grid grid-cols-2 gap-3">
									{[
										{
											value: "PENYEWA" as const,
											label: "Tenant",
										},
										{
											value: "PEMILIK" as const,
											label: "Owner",
										},
									].map((option) => (
										<button
											key={option.value}
											type="button"
											onClick={() => setRole(option.value)}
											aria-pressed={role === option.value}
											className={`h-11 rounded-xl border text-sm font-semibold transition-colors ${
												role === option.value
													? "border-[#2158f5] bg-[#eef3ff] text-[#2158f5]"
													: "border-[#e1e2e8] bg-[#f3f3f6] text-[#666875]"
											}`}
										>
											{option.label}
										</button>
									))}
								</div>
							</div>

							<Button
								type="submit"
								disabled
								className="h-[43px] w-full rounded-full bg-[#2158f5] text-sm font-semibold text-white"
							>
								Create account
								<ArrowUpRight className="ml-1 size-4" />
							</Button>

							<p className="text-center text-sm text-[#666875]">
								Already have an account?{" "}
								<button
									type="button"
									onClick={() => router.push("/auth/login")}
									className="font-semibold text-[#2158f5] hover:underline"
								>
									Sign in
								</button>
							</p>

							<p className="text-center text-xs text-[#737581]">
								UI preview only. Account creation is not connected yet.
							</p>
						</form>
					</div>
				</section>

				<aside className="relative hidden min-h-[650px] overflow-hidden rounded-[24px] bg-[#e6e1d8] lg:block">
					<Image
						src="/images/renthouse-login-villa.jpg"
						alt="Villa tropis dengan kolam renang"
						fill
						priority
						sizes="(min-width: 1280px) 47vw, (min-width: 1024px) 38vw, 100vw"
						className="object-cover"
					/>
					<div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
					<div className="absolute bottom-7 left-7 right-7 rounded-2xl bg-white px-5 py-4 shadow-lg">
						<p className="text-[10px] font-bold uppercase tracking-wide text-[#2158f5]">
							The Bali Edit / 01
						</p>
						<p className="mt-1 text-xl font-bold tracking-tight text-[#111216]">
							Come home to somewhere better.
						</p>
					</div>
				</aside>
			</div>
		</main>
	);
};

export default RegisterView;
