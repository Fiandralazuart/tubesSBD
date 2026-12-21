import { Database, LockKeyhole, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

const rolePermissions = [
	{
		role: "ADMIN",
		description: "Platform administration",
		permissions: [
			"Limited read + manage",
			"Read + create/update/delete",
			"Read + create/update/delete",
			"Read",
		],
	},
	{
		role: "PEMILIK",
		description: "Property owner",
		permissions: [
			"No access",
			"Read + create/update/delete",
			"Read + update",
			"No access",
		],
	},
	{
		role: "PENYEWA",
		description: "Tenant",
		permissions: [
			"No access",
			"Read",
			"Read + create/update",
			"No access",
		],
	},
];

const permissionColumns = [
	"DATABASE ROLE",
	"USER ACCOUNTS",
	"PROPERTIES",
	"RENTALS",
	"ACTIVITY LOGS",
];

const DatabaseSecurityView = () => {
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

			<section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
				<div className="border-b border-slate-100 p-5 sm:p-6">
					<h2 className="text-xl font-semibold tracking-tight">
						Role access matrix
					</h2>
					<p className="mt-1 text-sm text-slate-500">
						Privileges defined for RentHouse database roles.
					</p>
				</div>

				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow className="bg-slate-50 hover:bg-slate-50">
								{permissionColumns.map((column) => (
									<TableHead
										key={column}
										className="whitespace-nowrap px-5 py-4 text-xs font-semibold tracking-wide text-slate-500"
									>
										{column}
									</TableHead>
								))}
							</TableRow>
						</TableHeader>
						<TableBody>
							{rolePermissions.map((role) => (
								<TableRow key={role.role}>
									<TableCell className="min-w-48 px-5 py-4">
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
									</TableCell>
									{role.permissions.map((permission, index) => (
										<TableCell
											key={`${role.role}-${permissionColumns[index + 1]}`}
											className="min-w-48 px-5 py-4"
										>
											<span
												className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
													permission === "No access"
														? "bg-slate-100 text-slate-500"
														: "bg-emerald-50 text-emerald-700"
												}`}
											>
												{permission}
											</span>
										</TableCell>
									))}
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
				<p className="border-t border-slate-100 px-5 py-3 text-xs leading-5 text-slate-500">
					Static overview from the project SQL grants. API
					authorization and record-level access checks remain
					enforced by the backend.
				</p>
			</section>
		</>
	);
};

export default DatabaseSecurityView;
