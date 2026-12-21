import { cn } from "@/lib/utils";
import { StatusSewa } from "@/src/types/sewa";

export const RENTAL_STATUS: Record<
	StatusSewa,
	{ label: string; badge: string; dot: string }
> = {
	MENUNGGU: {
		label: "Pending",
		badge: "bg-amber-50 text-amber-700",
		dot: "bg-amber-500",
	},
	DISETUJUI: {
		label: "Approved",
		badge: "bg-emerald-50 text-emerald-700",
		dot: "bg-emerald-500",
	},
	BERLANGSUNG: {
		label: "Ongoing",
		badge: "bg-blue-50 text-blue-700",
		dot: "bg-blue-500",
	},
	SELESAI: {
		label: "Completed",
		badge: "bg-teal-50 text-teal-700",
		dot: "bg-teal-500",
	},
	DIBATALKAN: {
		label: "Cancelled",
		badge: "bg-slate-100 text-slate-600",
		dot: "bg-slate-400",
	},
};

interface Props {
	status: StatusSewa;
	className?: string;
}

const RentalStatusBadge = ({ status, className }: Props) => {
	const config = RENTAL_STATUS[status];

	return (
		<span
			className={cn(
				"inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
				config.badge,
				className,
			)}
		>
			<span className={cn("size-1.5 rounded-full", config.dot)} />
			{config.label}
		</span>
	);
};

export default RentalStatusBadge;
