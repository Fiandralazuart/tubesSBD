import { Activity, Search, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

const activityColumns = [
	"ACTOR",
	"ACTIVITY",
	"RELATED TABLE",
	"RECORD ID",
	"TIMESTAMP",
];

const ActivityLogView = () => {
	return (
		<>
			<section className="mb-8 sm:mb-10">
				<p className="text-xs font-bold tracking-[0.16em] text-blue-700 sm:text-sm">
					ADMIN WORKSPACE <span className="mx-1 text-slate-400">/</span>{" "}
					ACTIVITY LOG
				</p>
				<h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">
					Activity log
				</h1>
				<p className="mt-3 max-w-2xl text-base text-slate-500 sm:text-lg">
					Review a chronological record of actions across RentHouse.
				</p>
			</section>

			<section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
				<div className="flex flex-col gap-5 border-b border-slate-100 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
					<div>
						<h2 className="text-xl font-semibold tracking-tight">
							Recent activity
						</h2>
						<p className="mt-1 text-sm text-slate-500">
							System and account events recorded by RentHouse.
						</p>
					</div>

					<div className="flex flex-col gap-3 sm:flex-row">
						<div className="relative min-w-0 sm:w-64">
							<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
							<Input
								disabled
								placeholder="Search activity..."
								aria-label="Search activity"
								className="pl-10"
							/>
						</div>
						<Button variant="outline" disabled>
							<SlidersHorizontal />
							Filter activity
						</Button>
					</div>
				</div>

				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow className="bg-slate-50 hover:bg-slate-50">
								{activityColumns.map((column) => (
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
									colSpan={activityColumns.length}
									className="h-72 px-5 text-center"
								>
									<div className="mx-auto flex max-w-sm flex-col items-center">
										<div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
											<Activity className="h-7 w-7" />
										</div>
										<p className="font-semibold text-slate-900">
											No activity to display
										</p>
										<p className="mt-2 text-sm leading-6 text-slate-500">
											The seed file has no activity records.
											Events will appear here when activity
											data is available.
										</p>
									</div>
								</TableCell>
							</TableRow>
						</TableBody>
					</Table>
				</div>
				<p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
					UI preview only. Search and filters are not connected yet.
				</p>
			</section>
		</>
	);
};

export default ActivityLogView;
