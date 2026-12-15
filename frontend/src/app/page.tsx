import {
	House,
	Code2,
	Construction,
	ShieldCheck,
	Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function HomePage() {
	return (
		<main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F8FAFC] px-6 py-12">
			{/* Background Decoration */}
			<div className="pointer-events-none absolute -right-40 -top-40 size-[500px] rounded-full bg-blue-100/70 blur-3xl" />
			<div className="pointer-events-none absolute -bottom-40 -left-40 size-[450px] rounded-full bg-cyan-100/60 blur-3xl" />

			<div className="relative w-full max-w-3xl">
				{/* Brand */}
				<div className="mb-12 flex items-center justify-center gap-3">
					<div className="flex size-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200">
						<House size={25} />
					</div>

					<div>
						<h1 className="text-2xl font-bold tracking-tight text-slate-900">
							Rent<span className="text-blue-600">house</span>
						</h1>
						<p className="text-[10px] font-medium tracking-[0.2em] text-slate-400">
							PROPERTY MANAGEMENT SYSTEM
						</p>
					</div>
				</div>

				{/* Main Announcement */}
				<Card className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-blue-900/5">
					<CardContent className="px-7 py-12 text-center sm:px-14 sm:py-16">
						{/* Status */}
						<Badge
							variant="outline"
							className="mb-9 gap-2 rounded-full border-blue-200 bg-blue-50 px-4 py-2 text-blue-700"
						>
							<span className="size-2 animate-pulse rounded-full bg-blue-600" />
							UNDER DEVELOPMENT
						</Badge>

						{/* Illustration */}
						<div className="relative mx-auto mb-10 flex size-36 items-center justify-center rounded-[2rem] bg-gradient-to-br from-blue-50 to-cyan-100">
							<div className="absolute inset-3 rounded-3xl border border-blue-200/60" />

							<House size={65} strokeWidth={1.5} className="text-blue-600" />

							<div className="absolute -right-3 -top-3 flex size-12 items-center justify-center rounded-2xl border-4 border-white bg-cyan-500 text-white shadow-lg">
								<Construction size={22} />
							</div>

							<div className="absolute -bottom-2 -left-3 flex size-10 items-center justify-center rounded-xl border-4 border-white bg-blue-600 text-white shadow-lg">
								<Code2 size={18} />
							</div>
						</div>

						{/* Heading */}
						<h2 className="text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
							Something Great
							<span className="mt-2 block text-blue-600">Is Taking Shape.</span>
						</h2>

						<p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-slate-500 sm:text-base">
							Kami sedang membangun Renthouse, sebuah platform pengelolaan
							penyewaan properti yang dirancang untuk menghubungkan pemilik
							rumah, penyewa, dan administrator dalam satu sistem terintegrasi.
						</p>

						{/* Divider */}
						<Separator className="my-9" />

						{/* Development Information */}
						<div className="grid gap-5 text-left sm:grid-cols-2">
							<div className="flex items-start gap-4 rounded-2xl bg-slate-50 p-5">
								<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
									<Code2 size={21} />
								</div>

								<div>
									<h3 className="text-sm font-semibold text-slate-900">
										Development Phase
									</h3>
									<p className="mt-1 text-xs leading-6 text-slate-500">
										Sistem sedang dalam proses pengembangan dan integrasi fitur.
									</p>
								</div>
							</div>

							<div className="flex items-start gap-4 rounded-2xl bg-slate-50 p-5">
								<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-cyan-100 text-cyan-600">
									<ShieldCheck size={21} />
								</div>

								<div>
									<h3 className="text-sm font-semibold text-slate-900">
										Secure Management
									</h3>
									<p className="mt-1 text-xs leading-6 text-slate-500">
										Mengembangkan pengelolaan properti dengan kontrol akses
										pengguna.
									</p>
								</div>
							</div>
						</div>

						{/* Footer Message */}
						<div className="mt-10">
							<div className="flex items-center justify-center gap-2 text-sm font-medium text-blue-600">
								<Sparkles size={16} />
								Building a Better Rental Experience
							</div>

							<p className="mt-3 text-xs text-slate-400">
								Thank you for your patience while we build something better.
							</p>
						</div>
					</CardContent>
				</Card>

				{/* Footer */}
				<footer className="mt-8 flex flex-col items-center justify-between gap-3 text-xs text-slate-400 sm:flex-row">
					<p>© 2026 Renthouse. All rights reserved.</p>

					<p className="flex items-center gap-2">
						<span className="size-2 rounded-full bg-emerald-500" />
						Development Environment
					</p>
				</footer>
			</div>
		</main>
	);
}
