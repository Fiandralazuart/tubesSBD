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
import sewaServices from "@/src/services/sewa.service";
import { Rental, UpdateSewaDTO } from "@/src/types/sewa";

const MAX_REASON = 500;

interface Props {
	rental: Rental | null;
	onClose: () => void;
	onCancelled?: () => void;
}

const CancelForm = ({
	rental,
	onClose,
	onCancelled,
}: {
	rental: Rental;
	onClose: () => void;
	onCancelled?: () => void;
}) => {
	const [reason, setReason] = useState("");
	const queryClient = useQueryClient();

	const { mutateAsync: cancelRental, isPending } = useMutation({
		mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
			const payload: UpdateSewaDTO = {
				status_sewa: "DIBATALKAN",
				alasan_pembatalan: reason,
			};

			return sewaServices.updateSewa(payload, id);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["rental"] });
		},
	});

	const trimmed = reason.trim();

	const handleConfirm = async () => {
		if (!trimmed) return;

		try {
			await cancelRental({ id: rental.id, reason: trimmed });

			toast.success(`Rental request ${rental.code} has been cancelled.`);

			onClose();
			onCancelled?.();
		} catch (error) {
			toast.error(getErrorMessage(error, "Failed to cancel rental request"));
		}
	};

	return (
		<>
			<DialogHeader>
				<DialogTitle className="text-lg font-bold">
					Cancel rental request
				</DialogTitle>

				<DialogDescription>
					{rental.propertyName} · {rental.code}. This can only be done while the
					request is still pending.
				</DialogDescription>
			</DialogHeader>

			<div className="space-y-2">
				<Label htmlFor="cancel-reason" className="text-sm font-semibold">
					Reason for cancellation
				</Label>

				<Textarea
					id="cancel-reason"
					value={reason}
					maxLength={MAX_REASON}
					onChange={(event) => setReason(event.target.value)}
					placeholder="Tell us why you are cancelling this request"
					className="min-h-28 rounded-xl"
				/>

				<p className="text-right text-xs text-slate-400">
					{reason.length}/{MAX_REASON}
				</p>
			</div>

			<DialogFooter>
				<Button variant="outline" onClick={onClose} disabled={isPending}>
					Keep request
				</Button>

				<Button
					variant="destructive"
					onClick={handleConfirm}
					disabled={!trimmed || isPending}
				>
					{isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
					Cancel request
				</Button>
			</DialogFooter>
		</>
	);
};

const CancelRentalDialog = ({ rental, onClose, onCancelled }: Props) => {
	return (
		<Dialog
			open={Boolean(rental)}
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
		>
			<DialogContent className="sm:max-w-md">
				{rental && (
					<CancelForm
						rental={rental}
						onClose={onClose}
						onCancelled={onCancelled}
					/>
				)}
			</DialogContent>
		</Dialog>
	);
};

export default CancelRentalDialog;
