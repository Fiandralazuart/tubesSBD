"use client";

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
import { getErrorMessage, getErrorStatus } from "@/src/lib/error";
import ownerPropertyServices from "../owner.service";
import { OwnerProperty } from "../owner.types";

interface Props {
	property: OwnerProperty | null;
	onClose: () => void;
	onDeleted: () => void;
}

const DeleteHouseDialog = ({ property, onClose, onDeleted }: Props) => {
	const queryClient = useQueryClient();

	const { mutate: remove, isPending } = useMutation({
		mutationFn: (id: string) => ownerPropertyServices.remove(id),
		onSuccess: () => {
			toast.success("Property deleted.");
			onDeleted();
			queryClient.invalidateQueries({ queryKey: ["owner"] });
			onClose();
		},
		onError: (error) => {
			// 409: rumah masih dirujuk oleh data sewa
			toast.error(
				getErrorStatus(error) === 409
					? "This property has rental records and can't be deleted. Unpublish it instead."
					: getErrorMessage(error, "Failed to delete property"),
			);
		},
	});

	return (
		<Dialog
			open={property !== null}
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
		>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle className="text-lg font-bold">
						Delete property
					</DialogTitle>
					<DialogDescription>
						{property?.name} will be removed permanently. This can&apos;t be
						undone.
					</DialogDescription>
				</DialogHeader>

				<DialogFooter>
					<Button variant="outline" onClick={onClose} disabled={isPending}>
						Keep property
					</Button>
					<Button
						variant="destructive"
						disabled={isPending}
						onClick={() => property && remove(property.id)}
					>
						{isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
						Delete
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};

export default DeleteHouseDialog;
