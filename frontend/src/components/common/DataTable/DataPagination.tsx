import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

import {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";

import { PAGE_LIMIT } from "./constants";

interface Props {
	page: number;
	totalPage: number;

	limit: number;

	onLimitChange?: (limit: number) => void;
	onPageChange?: (page: number) => void;

	// Tampilkan pilihan "Rows" (default: true)
	showLimit?: boolean;
	// Tampilkan garis pemisah di atas pagination (default: true)
	bordered?: boolean;
	// Class tambahan untuk halaman yang sedang aktif
	activeClassName?: string;
}

type PageItem = number | "ellipsis-start" | "ellipsis-end";

// Contoh: 1 … 4 5 6 … 20
const getPageItems = (page: number, totalPage: number): PageItem[] => {
	if (totalPage <= 7) {
		return Array.from({ length: totalPage }, (_, i) => i + 1);
	}

	const start = Math.max(2, page - 1);
	const end = Math.min(totalPage - 1, page + 1);

	const items: PageItem[] = [1];

	if (start > 2) items.push("ellipsis-start");

	for (let i = start; i <= end; i++) items.push(i);

	if (end < totalPage - 1) items.push("ellipsis-end");

	items.push(totalPage);

	return items;
};

export default function DataPagination(props: Props) {
	const {
		page,
		totalPage,
		limit,
		onLimitChange,
		onPageChange,
		showLimit = true,
		bordered = true,
		activeClassName,
	} = props;

	return (
		<div
			className={cn(
				"flex items-center justify-between",
				bordered && "border-t pt-4",
				!showLimit && "justify-end",
			)}
		>
			{showLimit && (
				<div className="flex items-center gap-2">
					<p className="text-sm text-muted-foreground">Rows</p>

					<Select
						value={String(limit)}
						onValueChange={(v) => onLimitChange?.(Number(v))}
					>
						<SelectTrigger className="w-20">
							<SelectValue />
						</SelectTrigger>

						<SelectContent>
							{PAGE_LIMIT.map((item) => (
								<SelectItem key={item} value={String(item)}>
									{item}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			)}

			<Pagination className={cn(!showLimit && "mx-0 w-auto")}>
				<PaginationContent>
					<PaginationItem>
						<PaginationPrevious
							aria-disabled={page <= 1}
							className={cn(page <= 1 && "pointer-events-none opacity-50")}
							onClick={() => page > 1 && onPageChange?.(page - 1)}
						/>
					</PaginationItem>

					{getPageItems(page, totalPage).map((item) =>
						typeof item === "number" ? (
							<PaginationItem key={item}>
								<PaginationLink
									isActive={page === item}
									className={cn(page === item && activeClassName)}
									onClick={() => onPageChange?.(item)}
								>
									{item}
								</PaginationLink>
							</PaginationItem>
						) : (
							<PaginationItem key={item}>
								<PaginationEllipsis />
							</PaginationItem>
						),
					)}

					<PaginationItem>
						<PaginationNext
							aria-disabled={page >= totalPage}
							className={cn(
								page >= totalPage && "pointer-events-none opacity-50",
							)}
							onClick={() => page < totalPage && onPageChange?.(page + 1)}
						/>
					</PaginationItem>
				</PaginationContent>
			</Pagination>
		</div>
	);
}
