"use client";

import { Database, LockKeyhole, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import DataTable from "@/src/components/common/DataTable";
import { Column } from "@/src/components/common/DataTable/types";

const rolePermissions = [
	{
		id: "ADMIN",
		role: "ADMIN",
		description: "Platform administration",
		userAccounts: "Limited read + manage",
		properties: "Read + create/update/delete",
		rentals: "Read + create/update/delete",
		activityLogs: "Read",
	},
	{
		id: "PEMILIK",
		role: "PEMILIK",
		description: "Property owner",
		userAccounts: "No access",
		properties: "Read + create/update/delete",
		rentals: "Read + update",
		activityLogs: "No access",
	},
	{
		id: "PENYEWA",
		role: "PENYEWA",
		description: "Tenant",
		userAccounts: "No access",
		properties: "Read",
		rentals: "Read + create/update",
		activityLogs: "No access",
	},
];

type RolePermission = (typeof rolePermissions)[number];

const columns: Column<RolePermission>[] = [
	{ key: "role", title: "DATABASE ROLE" },
	{ key: "userAccounts", title: "USER ACCOUNTS" },
	{ key: "properties", title: "PROPERTIES" },
	{ key: "rentals", title: "RENTALS" },
	{ key: "activityLogs", title: "ACTIVITY LOGS" },
];

const DatabaseSecurityView = () => {
	const renderCell = (
		role: RolePermission,
		key: keyof RolePermission | "actions",
	) => {
		if (key === "role") {
			return (
				<div className="flex flex-col items-start gap-1">
					<Badge
						variant="outline"
						className="border-blue-200 bg-blue-50 text-blue-700"
					>
						{role.role}
					</Badge>
					<span className="text-xs text-slate-500">
						{role.description}
					</span>
				</div>
			);
		}

		if (
			key === "userAccounts" ||
			key === "properties" ||
			key === "rentals" ||
			key === "activityLogs"
		) {
			const permission = role[key];
			return (
				<span
					className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
						permission === "No access"
							? "bg-slate-100 text-slate-500"
							: "bg-emerald-50 text-emerald-700"
					}`}
				>
					{permission}
				</span>
			);
		}

		if (key === "actions") return "-";

		return String(role[key] ?? "-");
	};

	return (
		<>
			<section className="mb-8 sm:mb-10">
				<p className="text-xs font-bold tracking-[0.16em] text-blue-700 sm:text-sm">
					ADMIN WORKSPACE <span className="mx-1 text-slate-400">/</span>{" "}
					DATABASE SECURITY
				</p>
				<h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">
					Database security
				</h1>
				<p className="mt-3 max-w-2xl text-base text-slate-500 sm:text-lg">
					Review database privileges assigned to each RentHouse role.
				</p>
			</section>

			<div className="mb-6 grid gap-4 md:grid-cols-3">
				<div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
					<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
						<Database className="h-5 w-5" />
					</div>
					<div>
						<p className="text-sm text-slate-500">Database roles</p>
						<p className="mt-1 text-xl font-semibold">3 configured</p>
					</div>
				</div>

				<div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
					<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
						<ShieldCheck className="h-5 w-5" />
					</div>
					<div>
						<p className="text-sm text-slate-500">Access model</p>
						<p className="mt-1 text-xl font-semibold">Role-based</p>
					</div>
				</div>

				<div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
					<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
						<LockKeyhole className="h-5 w-5" />
					</div>
					<div>
						<p className="text-sm text-slate-500">Configuration</p>
						<p className="mt-1 text-xl font-semibold">SQL grants</p>
					</div>
				</div>
			</div>

			<DataTable
				title="Role access matrix"
				description="Privileges defined for RentHouse database roles."
				data={rolePermissions}
				columns={columns}
				renderCell={renderCell}
				totalData={rolePermissions.length}
				page={1}
				totalPage={1}
				limit={rolePermissions.length}
				showLimit={false}
				itemLabel="roles"
			/>
		</>
	);
};

export default DatabaseSecurityView;
