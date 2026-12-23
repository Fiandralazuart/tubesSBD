"use client";

import { AlertTriangle } from "lucide-react";

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface DeletePropertyModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	propertyName: string;
	isPending: boolean;
	onConfirm: () => void;
}

const DeletePropertyModal = ({
	open,
	onOpenChange,
	propertyName,
	isPending,
	onConfirm,
}: DeletePropertyModalProps) => {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
						<AlertTriangle className="h-6 w-6 text-red-600" />
					</div>

					<DialogTitle>Delete Property</DialogTitle>

					<DialogDescription>
						Are you sure you want to delete this property?
					</DialogDescription>
				</DialogHeader>

				<div className="rounded-lg border border-red-200 bg-red-50 p-4">
					<p className="text-sm font-medium text-red-800">{propertyName}</p>
					<p className="mt-1 text-xs text-red-600">
						This action cannot be undone.
					</p>
				</div>

				<Separator />

				<DialogFooter>
					<Button
						variant="outline"
						disabled={isPending}
						onClick={() => onOpenChange(false)}
					>
						Cancel
					</Button>

					<Button
						variant="destructive"
						disabled={isPending}
						onClick={onConfirm}
					>
						{isPending ? "Deleting..." : "Delete Property"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};

export default DeletePropertyModal;
