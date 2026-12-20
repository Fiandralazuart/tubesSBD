import {
	Archive,
	Clock3,
	Database,
	HardDrive,
	RotateCcw,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

const backupHistoryColumns = ["FILENAME", "TYPE", "CREATED"];

const BackupView = () => {
	return (
		<>
			<section className="mb-8 sm:mb-10">
				<p className="text-xs font-bold tracking-[0.16em] text-blue-700 sm:text-sm">
					ADMIN WORKSPACE <span className="mx-1 text-slate-400">/</span>{" "}
					BUSINESS CONTINUITY
				</p>
				<h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">
					Backup &amp; recovery
				</h1>
				<p className="mt-3 max-w-2xl text-base text-slate-500 sm:text-lg">
					Protect marketplace data and recover from a verified restore
					point.
				</p>
			</section>

			<section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
				<div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<p className="text-xs font-bold tracking-wide text-blue-700">
							LATEST BACKUP
						</p>
						<h2 className="mt-2 text-2xl font-semibold tracking-tight">
							No backup data available
						</h2>
						<p className="mt-2 text-sm text-slate-500">
							This preview is not connected to backup history.
						</p>
					</div>
					<Badge
						variant="outline"
						className="w-fit border-slate-200 bg-slate-50 text-slate-600"
					>
						Not available
					</Badge>
				</div>
			</section>

			<section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
				<div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
					<div>
						<h2 className="text-xl font-semibold tracking-tight">
							Backup history
						</h2>
						<p className="mt-1 text-sm text-slate-500">
							Completed backup files and recovery points.
						</p>
					</div>
					<div className="flex flex-wrap gap-2">
						<Button disabled>
							<Database />
							Run full backup
						</Button>
						<Button variant="outline" disabled>
							<RotateCcw />
							Restore
						</Button>
					</div>
				</div>

				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow className="bg-slate-50 hover:bg-slate-50">
								{backupHistoryColumns.map((column) => (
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
							<TableRow>
								<TableCell
									colSpan={backupHistoryColumns.length}
									className="h-56 px-5 text-center"
								>
									<div className="mx-auto flex max-w-sm flex-col items-center">
										<div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
											<Archive className="h-7 w-7" />
										</div>
										<p className="font-semibold text-slate-900">
											No backup history yet
										</p>
										<p className="mt-2 text-sm leading-6 text-slate-500">
											Backup records will appear here after
											the backup process is connected to this
											page.
										</p>
									</div>
								</TableCell>
							</TableRow>
						</TableBody>
					</Table>
				</div>
			</section>

			<section className="grid gap-4 md:grid-cols-3">
				<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
					<div className="flex items-center gap-3">
						<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
							<HardDrive className="h-5 w-5" />
						</div>
						<h3 className="font-semibold">Full backup</h3>
					</div>
					<p className="mt-3 text-sm leading-6 text-slate-500">
						Compressed SQL backup created with mysqldump.
					</p>
				</div>

				<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
					<div className="flex items-center gap-3">
						<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
							<Archive className="h-5 w-5" />
						</div>
						<h3 className="font-semibold">Binary logs</h3>
					</div>
					<p className="mt-3 text-sm leading-6 text-slate-500">
						Log files are copied as a separate recovery option.
					</p>
				</div>

				<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
					<div className="flex items-center gap-3">
						<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
							<Clock3 className="h-5 w-5" />
						</div>
						<h3 className="font-semibold">Retention period</h3>
					</div>
					<p className="mt-3 text-sm leading-6 text-slate-500">
						Full backup files are retained for 14 days.
					</p>
				</div>
			</section>

			<p className="mt-5 text-xs leading-5 text-slate-500">
				UI preview only. Backup and restore controls do not run the
				backend script.
			</p>
		</>
	);
};

export default BackupView;
