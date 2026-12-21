"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/src/lib/error";
import { formatCurrency, formatDateRange } from "@/src/lib/format";
import sewaServices from "@/src/services/sewa.service";
import { Rental } from "@/src/types/sewa";
import { RENTAL_ACTIONS, RentalAction } from "./Rentals.constant";

const MAX_REASON = 500;

interface FormProps {
	rental: Rental;
	action: RentalAction;
	onClose: () => void;
}

const ActionForm = ({ rental, action, onClose }: FormProps) => {
	const [reason, setReason] = useState("");
	const queryClient = useQueryClient();

	const config = RENTAL_ACTIONS[action];
	const isReject = action === "reject";
	const trimmed = reason.trim();

	const { mutate: updateStatus, isPending } = useMutation({
		mutationFn: () =>
			sewaServices.updateSewa(
				{
					status_sewa: config.status,
					...(isReject && { alasan_pembatalan: trimmed }),
				},
				rental.id,
			),
		onSuccess: () => {
			toast.success(`Rental ${rental.code} has been ${config.success}.`);
			queryClient.invalidateQueries({ queryKey: ["owner"] });
			onClose();
		},
		onError: (error) => {
			toast.error(getErrorMessage(error, "Failed to update rental"));
		},
	});

	return (
		<>
			<DialogHeader>
				<DialogTitle className="text-lg font-bold">{config.title}</DialogTitle>
				<DialogDescription>{config.description}</DialogDescription>
			</DialogHeader>

			<div className="rounded-xl bg-slate-50 p-4 text-sm">
				<p className="font-semibold text-slate-900">{rental.propertyName}</p>
				<p className="mt-1 text-slate-500">
					{rental.tenantName} · {rental.code}
				</p>
				<p className="mt-1 text-slate-500">
					{formatDateRange(rental.startDate, rental.endDate)} · {rental.nights}{" "}
					{rental.nights === 1 ? "night" : "nights"}
				</p>
				<p className="mt-2 font-semibold text-slate-900">
					{formatCurrency(rental.total)}
				</p>
			</div>

			{isReject && (
				<div className="space-y-2">
					<Label htmlFor="reject-reason" className="text-sm font-semibold">
						Reason for rejection
					</Label>
					<Textarea
						id="reject-reason"
						value={reason}
						maxLength={MAX_REASON}
						onChange={(event) => setReason(event.target.value)}
						placeholder="Tell the tenant why you are rejecting this request"
						className="min-h-28 rounded-xl"
					/>
					<p className="text-right text-xs text-slate-400">
						{reason.length}/{MAX_REASON}
					</p>
				</div>
			)}

			<DialogFooter>
				<Button variant="outline" onClick={onClose} disabled={isPending}>
					Back
				</Button>
				<Button
					variant={isReject ? "destructive" : "default"}
					className={
						isReject ? undefined : "bg-blue-600 text-white hover:bg-blue-700"
					}
					disabled={isPending || (isReject && !trimmed)}
					onClick={() => updateStatus()}
				>
					{isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
					{config.title}
				</Button>
			</DialogFooter>
		</>
	);
};

interface Props {
	target: { rental: Rental; action: RentalAction } | null;
	onClose: () => void;
}

const RentalActionDialog = ({ target, onClose }: Props) => (
	<Dialog
		open={target !== null}
		onOpenChange={(open) => {
			if (!open) onClose();
		}}
	>
		<DialogContent className="sm:max-w-md">
			{target && (
				<ActionForm
					rental={target.rental}
					action={target.action}
					onClose={onClose}
				/>
			)}
		</DialogContent>
	</Dialog>
);

export default RentalActionDialog;
