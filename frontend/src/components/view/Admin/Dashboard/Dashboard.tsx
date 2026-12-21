"use client";

import Link from "next/link";
import {
	Activity,
	Building2,
	ClipboardList,
	HardDrive,
	Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import DataTable from "@/src/components/common/DataTable";
import { Column } from "@/src/components/common/DataTable/types";
import useAdminDashboard, {
	DashboardActivity,
} from "./useAdminDashboard";

interface StatCardProps {
	label: string;
	value: number;
	href: string;
	icon: LucideIcon;
}

const StatCard = ({ label, value, href, icon: Icon }: StatCardProps) => (
	<Link
		href={href}
		className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
	>
		<div className="flex items-center justify-between">
			<div>
				<p className="text-sm text-slate-500">{label}</p>
				<p className="mt-2 text-3xl font-bold text-slate-950">{value}</p>
			</div>
			<div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
				<Icon className="size-5" />
			</div>
		</div>
	</Link>
);

const activityColumns: Column<DashboardActivity>[] = [
	{ key: "nama_pengguna", title: "Actor" },
	{ key: "aktivitas", title: "Activity" },
	{ key: "tabel_terkait", title: "Table" },
	{ key: "dibuat_pada", title: "Time" },
];

const DashboardView = () => {
	const { data, isLoading, isError, refetch } = useAdminDashboard();

	const renderActivity = (
		activity: DashboardActivity,
		key: keyof DashboardActivity | "actions",
	) => {
		if (key === "dibuat_pada") {
			return new Date(activity.dibuat_pada).toLocaleString("id-ID");
		}

		if (key === "actions") return "-";

		return String(activity[key] ?? "-");
	};

	if (isError) {
		return (
			<div className="rounded-2xl border border-red-200 bg-red-50 p-6">
				<p className="font-semibold text-red-700">
					Gagal memuat dashboard admin.
				</p>
				<Button variant="outline" className="mt-4" onClick={() => refetch()}>
					Coba lagi
				</Button>
			</div>
		);
	}

	const stats = [
		{
			label: "Pengguna",
			value: data?.userCount ?? 0,
			href: "/admin/users",
			icon: Users,
		},
		{
			label: "Properti",
			value: data?.propertyCount ?? 0,
			href: "/admin/houses",
			icon: Building2,
		},
		{
			label: "Penyewaan",
			value: data?.rentalCount ?? 0,
			href: "/admin/rentals",
			icon: ClipboardList,
		},
		{
			label: "Backup",
			value: data?.backupCount ?? 0,
			href: "/admin/backup",
			icon: HardDrive,
		},
	];

	return (
		<div className="space-y-8">
			<div>
				<p className="text-sm font-semibold text-blue-600">ADMIN DASHBOARD</p>
				<h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">
					Ringkasan RentHouse
				</h1>
				<p className="mt-2 text-slate-500">
					Pantau pengguna, properti, penyewaan, dan backup dari satu halaman.
				</p>
			</div>

			<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
				{stats.map((stat) => (
					<StatCard key={stat.label} {...stat} />
				))}
			</div>

			<DataTable
				title="Aktivitas terbaru"
				description="Aktivitas sistem yang paling baru."
				data={data?.activities ?? []}
				columns={activityColumns}
				renderCell={renderActivity}
				loading={isLoading}
				totalData={data?.activities.length ?? 0}
				page={1}
				totalPage={1}
				limit={data?.activities.length || 5}
				showLimit={false}
				itemLabel="activities"
			/>

			<Link
				href="/admin/activity-logs"
				className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
			>
				<Activity className="size-4" />
				Lihat semua activity log
			</Link>
		</div>
	);
};

export default DashboardView;
