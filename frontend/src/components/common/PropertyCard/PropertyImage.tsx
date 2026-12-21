import { Building, Building2, House, Trees } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { TipeRumah } from "@/src/types/rumah";

export const PROPERTY_TYPE_LABEL: Record<TipeRumah, string> = {
	RUMAH: "House",
	VILA: "Villa",
	APARTEMEN: "Apartment",
	PAVILIUN: "Pavilion",
};

// Database belum menyimpan foto properti, jadi digunakan visual placeholder
const PROPERTY_VISUAL: Record<
	TipeRumah,
	{ gradient: string; icon: LucideIcon }
> = {
	RUMAH: {
		gradient: "from-sky-700 via-blue-800 to-slate-900",
		icon: House,
	},
	VILA: {
		gradient: "from-emerald-700 via-teal-800 to-slate-900",
		icon: Trees,
	},
	APARTEMEN: {
		gradient: "from-indigo-700 via-blue-900 to-slate-900",
		icon: Building2,
	},
	PAVILIUN: {
		gradient: "from-cyan-700 via-sky-800 to-slate-900",
		icon: Building,
	},
};

interface Props {
	type: TipeRumah;
	className?: string;
}

const PropertyImage = ({ type, className }: Props) => {
	const { gradient, icon: Icon } = PROPERTY_VISUAL[type];

	return (
		<div
			className={cn(
				"relative flex size-full items-center justify-center overflow-hidden bg-gradient-to-br",
				gradient,
				className,
			)}
		>
			<div className="absolute -right-10 -top-10 size-44 rounded-full bg-white/10 blur-2xl" />
			<div className="absolute -bottom-12 -left-8 size-40 rounded-full bg-cyan-300/10 blur-2xl" />

			<Icon className="relative size-1/4 text-white/70" strokeWidth={1.25} />
		</div>
	);
};

export default PropertyImage;
