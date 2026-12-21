"use client";

import Link from "next/link";
import { ClipboardList, House, Clock3 } from "lucide-react";
import useOwnerDashboard from "./useOwnerDashboard";

const DashboardView = () => {
	const { propertyCount, pendingCount, activeCount, isLoading } =
		useOwnerDashboard();

	const cards = [
		{ label: "Properti saya", value: propertyCount, href: "/owner/houses", icon: House },
		{ label: "Permintaan baru", value: pendingCount, href: "/owner/rentals", icon: Clock3 },
		{ label: "Sewa aktif", value: activeCount, href: "/owner/rentals", icon: ClipboardList },
	];

	return (
		<div className="grid gap-5 md:grid-cols-3">
			{cards.map(({ label, value, href, icon: Icon }) => (
				<Link
					key={label}
					href={href}
					className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
				>
					<Icon className="size-6 text-blue-600" />
					<p className="mt-5 text-sm text-slate-500">{label}</p>
					<p className="mt-1 text-4xl font-bold">
						{isLoading ? "-" : value}
					</p>
				</Link>
		 ))}
		</div>
	);
};

export default DashboardView;
