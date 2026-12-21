import {
	House,
	MoreHorizontal,
	Plus,
	Search,
	SlidersHorizontal,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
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

const propertyColumns = [
	"PROPERTY",
	"OWNER",
	"LOCATION",
	"TYPE",
	"PRICE / NIGHT",
	"VISIBILITY",
	"ACTIONS",
];

const sampleProperties = [
	{
		name: "Rumah Minimalis Surabaya",
		owner: "Pemilik Rumah",
		city: "Surabaya",
		address: "Jl. Ahmad Yani No. 10",
		type: "Rumah",
		price: "Rp350.000",
		isPublished: true,
	},
	{
		name: "Villa Keluarga",
		owner: "Pemilik Rumah",
		city: "Malang",
		address: "Jl. Raya Batu No. 20",
		type: "Villa",
		price: "Rp750.000",
		isPublished: true,
	},
	{
		name: "Apartemen Modern",
		owner: "Pemilik Rumah",
		city: "Surabaya",
		address: "Jl. Pemuda No. 15",
		type: "Apartemen",
		price: "Rp500.000",
		isPublished: true,
	},
];

const PropertiesView = () => {
	return (
		<>
			<section className="mb-8 sm:mb-10">
				<p className="text-xs font-bold tracking-[0.16em] text-blue-700 sm:text-sm">
					ADMIN WORKSPACE <span className="mx-1 text-slate-400">/</span>{" "}
					PROPERTY MANAGEMENT
				</p>
				<h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">
					Properties
				</h1>
				<p className="mt-3 max-w-2xl text-base text-slate-500 sm:text-lg">
					Review property listings and publication details across
					RentHouse.
				</p>
			</section>

			<section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
				<div className="flex flex-col gap-5 border-b border-slate-100 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
					<div>
						<h2 className="text-xl font-semibold tracking-tight">
							Property directory
						</h2>
						<p className="mt-1 text-sm text-slate-500">
							Search and review properties submitted to the
							marketplace.
						</p>
					</div>

					<div className="flex flex-col gap-3 sm:flex-row">
						<div className="relative min-w-0 sm:w-64">
							<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
							<Input
								disabled
								placeholder="Search properties..."
								aria-label="Search properties"
								className="pl-10"
							/>
						</div>
						<Button variant="outline" disabled>
							<SlidersHorizontal />
							Filters
						</Button>
						<Button disabled>
							<Plus />
							Add property
						</Button>
					</div>
				</div>

				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow className="bg-slate-50 hover:bg-slate-50">
								{propertyColumns.map((column) => (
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
							{sampleProperties.map((property) => (
								<TableRow key={property.name}>
									<TableCell className="min-w-56 px-5 py-4">
										<div className="flex items-center gap-3">
											<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
												<House className="h-5 w-5" />
											</div>
											<span className="font-medium text-slate-900">
												{property.name}
											</span>
										</div>
									</TableCell>
									<TableCell className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
										{property.owner}
									</TableCell>
									<TableCell className="min-w-52 px-5 py-4">
										<p className="font-medium text-slate-800">
											{property.city}
										</p>
										<p className="mt-1 text-sm text-slate-500">
											{property.address}
										</p>
									</TableCell>
									<TableCell className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
										{property.type}
									</TableCell>
									<TableCell className="whitespace-nowrap px-5 py-4 text-sm font-medium text-slate-800">
										{property.price}
									</TableCell>
									<TableCell className="px-5 py-4">
										<Badge
											variant="outline"
											className={
												property.isPublished
													? "border-emerald-200 bg-emerald-50 text-emerald-700"
													: "border-slate-200 bg-slate-50 text-slate-600"
											}
										>
											{property.isPublished
												? "Published"
												: "Draft"}
										</Badge>
									</TableCell>
									<TableCell className="px-5 py-4">
										<Button
											variant="ghost"
											size="icon-sm"
											disabled
											aria-label={`Actions for ${property.name}`}
										>
											<MoreHorizontal />
										</Button>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
				<p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
					Sample listings from the database seed file. Search, filters,
					and actions are not connected yet.
				</p>
			</section>
		</>
	);
};

export default PropertiesView;
