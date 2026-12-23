"use client";

import { useEffect, useState } from "react";

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { AdminProperty } from "../useAdminProperties";

interface EditPropertyModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	property: AdminProperty | null;
	isPending: boolean;
	onSubmit: (status_publikasi: boolean) => void;
}

const EditPropertyModal = ({
	open,
	onOpenChange,
	property,
	isPending,
	onSubmit,
}: EditPropertyModalProps) => {
	const [statusPublikasi, setStatusPublikasi] = useState("true");

	useEffect(() => {
		if (property && open) {
			setStatusPublikasi(String(property.status_publikasi));
		}
	}, [property, open]);

	const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		onSubmit(statusPublikasi === "true");
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Edit Publication Status</DialogTitle>
					<DialogDescription>
						Change the publication status of this property.
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-5">
					<div className="space-y-2">
						<Label>Property</Label>
						<p className="rounded-md border bg-muted/40 px-3 py-2 text-sm font-medium">
							{property?.nama_properti ?? "-"}
						</p>
					</div>

					<div className="space-y-2">
						<Label htmlFor="status_publikasi">Publication Status</Label>

						<Select
							value={statusPublikasi}
							onValueChange={(value) => {
								if (value !== null) {
									setStatusPublikasi(value);
								}
							}}
						>
							<SelectTrigger id="status_publikasi">
								<SelectValue placeholder="Select status" />
							</SelectTrigger>

							<SelectContent>
								<SelectItem value="true">Published</SelectItem>
								<SelectItem value="false">Draft</SelectItem>
							</SelectContent>
						</Select>
					</div>

					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							disabled={isPending}
							onClick={() => onOpenChange(false)}
						>
							Cancel
						</Button>

						<Button type="submit" disabled={isPending}>
							{isPending ? "Saving..." : "Save Changes"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};

export default EditPropertyModal;
