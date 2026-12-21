"use client";

import { Loader2, Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useState } from "react";

import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

import DataPagination from "./DataPagination";
import { DataTableProps } from "./types";

export default function DataTable<T extends { id: string }>(
	props: DataTableProps<T>,
) {
	const {
		title,
		description,

		data,
		columns,
		renderCell,

		loading,

		search,
		onSearch,
		searchPlaceholder,

		toolbar,
		summary,

		addLabel,
		onAdd,

		totalData,

		page = 1,
		totalPage = 1,

		limit = 10,
		onLimitChange,
		onPageChange,

		variant = "default",
		itemLabel,
		showLimit = true,
		emptyMessage = "No data available.",
		className,
	} = props;

	const soft = variant === "soft";

	const [searchValue, setSearchValue] = useState(search ?? "");
	const [previousSearch, setPreviousSearch] = useState(search);

	if (search !== previousSearch) {
		setPreviousSearch(search);
		setSearchValue(search ?? "");
	}

	const total = totalData ?? 0;
	const from = data.length === 0 ? 0 : (page - 1) * limit + 1;
	const to = data.length === 0 ? 0 : from + data.length - 1;

	const hasTitle = Boolean(title || description || addLabel);

	const pagination = (
		<DataPagination
			page={page}
			totalPage={totalPage}
			limit={limit}
			onLimitChange={onLimitChange}
			onPageChange={onPageChange}
			showLimit={showLimit}
			bordered={!soft}
			activeClassName={
				soft
					? "border-blue-600 bg-blue-600 text-white hover:bg-blue-700 hover:text-white"
					: undefined
			}
		/>
	);

	const summaryText = itemLabel ? (
		<p className="text-sm text-muted-foreground">
			Showing{" "}
			<span className="font-medium">
				{from}–{to}
			</span>{" "}
			of <span className="font-medium">{total}</span> {itemLabel}
		</p>
	) : (
		<p className="text-sm text-muted-foreground">
			Showing <span className="font-medium">{data.length}</span> of{" "}
			<span className="font-medium">{total}</span> data
		</p>
	);

	const toolbarRow = (
		<div className="flex flex-wrap items-center gap-3">
			<div className="relative w-full max-w-sm flex-1">
				<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

				<Input
					value={searchValue}
					onChange={(e) => {
						setSearchValue(e.target.value);
						onSearch?.(e.target.value);
					}}
					placeholder={searchPlaceholder}
					className={cn(
						"pl-10",
						soft && "h-11 rounded-xl border-slate-200 bg-white",
					)}
				/>
			</div>

			{toolbar}

			{summary && <div className="ml-auto">{summary}</div>}
		</div>
	);

	const tableContent = (
		<Table>
			<TableHeader>
				<TableRow
					className={cn(
						"bg-muted/40 hover:bg-muted/40",
						soft && "bg-slate-50/80 hover:bg-slate-50/80",
					)}
				>
					{columns.map((column) => (
						<TableHead
							key={String(column.key)}
							className={cn(
								"font-semibold",
								soft &&
									"h-12 px-6 text-[11px] uppercase tracking-wider text-slate-500",
								column.className,
							)}
						>
							{column.title}
						</TableHead>
					))}
				</TableRow>
			</TableHeader>

			<TableBody>
				{loading ? (
					<TableRow>
						<TableCell colSpan={columns.length} className="h-40">
							<div className="flex justify-center">
								<Loader2 className="h-6 w-6 animate-spin text-primary" />
							</div>
						</TableCell>
					</TableRow>
				) : data.length === 0 ? (
					<TableRow>
						<TableCell
							colSpan={columns.length}
							className="h-40 text-center text-muted-foreground"
						>
							{emptyMessage}
						</TableCell>
					</TableRow>
				) : (
					data.map((item) => (
						<TableRow key={item.id} className="hover:bg-muted/40">
							{columns.map((column) => (
								<TableCell
									key={String(column.key)}
									className={cn(soft && "px-6 py-4", column.className)}
								>
									{renderCell(item, column.key)}
								</TableCell>
							))}
						</TableRow>
					))
				)}
			</TableBody>
		</Table>
	);

	if (soft) {
		return (
			<Card
				className={cn(
					"gap-0 rounded-2xl bg-white py-0 shadow-[0_4px_24px_rgba(15,23,42,0.05)] ring-slate-200/80",
					className,
				)}
			>
				<div className="space-y-4 px-5 py-5">
					{hasTitle && (
						<div className="flex items-start justify-between">
							<div>
								{title && <h2 className="text-xl font-semibold">{title}</h2>}

								{description && (
									<p className="mt-1 text-sm text-muted-foreground">
										{description}
									</p>
								)}
							</div>

							{addLabel && (
								<Button onClick={onAdd}>
									<Plus className="mr-2 h-4 w-4" />
									{addLabel}
								</Button>
							)}
						</div>
					)}

					{toolbarRow}
				</div>

				<div className="border-t border-slate-200/80">{tableContent}</div>

				<div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 px-6 py-4">
					{summaryText}
					{pagination}
				</div>
			</Card>
		);
	}

	return (
		<Card className={cn("shadow-sm", className)}>
			<CardHeader className="space-y-4">
				{hasTitle && (
					<div className="flex items-start justify-between">
						<div>
							{title && <CardTitle className="text-xl">{title}</CardTitle>}

							{description && (
								<p className="mt-1 text-sm text-muted-foreground">
									{description}
								</p>
							)}
						</div>

						{addLabel && (
							<Button onClick={onAdd}>
								<Plus className="mr-2 h-4 w-4" />
								{addLabel}
							</Button>
						)}
					</div>
				)}

				{toolbarRow}
			</CardHeader>

			<CardContent className="space-y-5">
				<div className="overflow-hidden rounded-lg border">{tableContent}</div>

				<div className="flex items-center justify-between border-t pt-4">
					{summaryText}
					{pagination}
				</div>
			</CardContent>
		</Card>
	);
}
