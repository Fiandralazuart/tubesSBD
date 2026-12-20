import { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface Props {
	icon: LucideIcon;
	title: string;
	description?: string;
	action?: ReactNode;
}

const EmptyState = ({ icon: Icon, title, description, action }: Props) => {
	return (
		<div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
			<div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
				<Icon size={26} />
			</div>

			<h3 className="text-base font-semibold text-slate-900">{title}</h3>

			{description && (
				<p className="mt-1.5 max-w-sm text-sm text-slate-500">{description}</p>
			)}

			{action && <div className="mt-5">{action}</div>}
		</div>
	);
};

export default EmptyState;
