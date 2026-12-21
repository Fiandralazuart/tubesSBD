"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import InputFile from "@/src/components/ui/InputFIle";
import { PROPERTY_TYPE_LABEL } from "@/src/components/common/PropertyCard/PropertyImage";
import { getErrorMessage } from "@/src/lib/error";
import { TipeRumah } from "@/src/types/rumah";
import ownerPropertyServices from "../owner.service";
import { OwnerProperty, PropertyDTO } from "../owner.types";
import usePropertyPhoto from "./usePropertyPhoto";

const TYPES = Object.keys(PROPERTY_TYPE_LABEL) as TipeRumah[];

// Batasan mengikuti validasi backend dan kolom DECIMAL(12, 2)
const schema = z.object({
	nama_properti: z
		.string()
		.trim()
		.min(1, "Property name is required")
		.max(150, "Maximum 150 characters"),
	kota: z
		.string()
		.trim()
		.min(1, "City is required")
		.max(100, "Maximum 100 characters"),
	alamat: z.string().trim().min(1, "Address is required"),
	harga_per_malam: z
		.string()
		.refine((value) => Number(value) > 0, "Price must be more than 0")
		.refine((value) => Number(value) < 10_000_000_000, "Price is too large"),
	tipe: z.enum(["RUMAH", "VILA", "APARTEMEN", "PAVILIUN"]),
	status_publikasi: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

const inputClass = "h-11 rounded-xl border-slate-200 bg-white px-3 text-sm";

const FieldError = ({ message }: { message?: string }) =>
	message ? (
		<p className="text-xs font-medium text-red-500">{message}</p>
	) : null;

const HouseForm = ({
	property,
	onClose,
}: {
	property: OwnerProperty | null;
	onClose: () => void;
}) => {
	const queryClient = useQueryClient();
	const photo = usePropertyPhoto();

	const {
		register,
		control,
		handleSubmit,
		formState: { errors },
	} = useForm<FormValues>({
		resolver: zodResolver(schema),
		defaultValues: {
			nama_properti: property?.name ?? "",
			kota: property?.city ?? "",
			alamat: property?.address ?? "",
			harga_per_malam: property ? String(property.pricePerNight) : "",
			tipe: property?.type ?? "RUMAH",
			status_publikasi: property?.isPublished ?? false,
		},
	});

	const { mutate: save, isPending } = useMutation({
		mutationFn: async (payload: PropertyDTO) => {
			if (property) await ownerPropertyServices.update(property.id, payload);
			else await ownerPropertyServices.create(payload);
		},
		onSuccess: () => {
			toast.success(property ? "Property updated." : "Property added.");
			queryClient.invalidateQueries({ queryKey: ["owner"] });
			onClose();
		},
		onError: (error) => {
			toast.error(getErrorMessage(error, "Failed to save property"));
		},
	});

	const onSubmit = handleSubmit((values) =>
		save({ ...values, harga_per_malam: Number(values.harga_per_malam) }),
	);

	return (
		<form onSubmit={onSubmit} noValidate className="space-y-4">
			<DialogHeader>
				<DialogTitle className="text-lg font-bold">
					{property ? "Edit property" : "Add property"}
				</DialogTitle>
				<DialogDescription>
					Tenants only see properties that are published.
				</DialogDescription>
			</DialogHeader>

			<div className="space-y-1">
				<InputFile
					name="photo"
					label={<p className="text-sm font-medium">Property photo</p>}
					isDropable
					isUploading={photo.isUploading}
					isDeleting={photo.isDeleting}
					onUpload={photo.upload}
					onDelete={photo.remove}
					preview={photo.preview}
				/>
				<p className="text-xs text-amber-700">
					The photo can be uploaded, but it isn&apos;t saved with the property
					yet.
				</p>
			</div>

			<div className="space-y-2">
				<Label htmlFor="nama_properti">Property name</Label>
				<Input
					id="nama_properti"
					className={inputClass}
					{...register("nama_properti")}
				/>
				<FieldError message={errors.nama_properti?.message} />
			</div>

			<div className="grid gap-4 sm:grid-cols-2">
				<div className="space-y-2">
					<Label htmlFor="kota">City</Label>
					<Input id="kota" className={inputClass} {...register("kota")} />
					<FieldError message={errors.kota?.message} />
				</div>

				<div className="space-y-2">
					<Label htmlFor="tipe">Type</Label>
					<Controller
						control={control}
						name="tipe"
						render={({ field }) => (
							<Select
								items={PROPERTY_TYPE_LABEL}
								value={field.value}
								onValueChange={field.onChange}
							>
								<SelectTrigger
									id="tipe"
									className="w-full rounded-xl border-slate-200 data-[size=default]:h-11"
								>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{TYPES.map((type) => (
										<SelectItem key={type} value={type}>
											{PROPERTY_TYPE_LABEL[type]}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						)}
					/>
					<FieldError message={errors.tipe?.message} />
				</div>
			</div>

			<div className="space-y-2">
				<Label htmlFor="alamat">Address</Label>
				<Textarea
					id="alamat"
					className="min-h-20 rounded-xl"
					{...register("alamat")}
				/>
				<FieldError message={errors.alamat?.message} />
			</div>

			<div className="space-y-2">
				<Label htmlFor="harga_per_malam">Price per night (Rp)</Label>
				<Input
					id="harga_per_malam"
					type="number"
					min={1}
					inputMode="numeric"
					className={inputClass}
					{...register("harga_per_malam")}
				/>
				<FieldError message={errors.harga_per_malam?.message} />
			</div>

			<label className="flex items-center gap-3 text-sm font-medium text-slate-700">
				<input
					type="checkbox"
					className="size-4 accent-blue-600"
					{...register("status_publikasi")}
				/>
				Publish this property
			</label>

			<DialogFooter>
				<Button
					type="button"
					variant="outline"
					onClick={onClose}
					disabled={isPending}
				>
					Cancel
				</Button>
				<Button
					type="submit"
					disabled={isPending || photo.isUploading}
					className="bg-blue-600 text-white hover:bg-blue-700"
				>
					{isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
					{property ? "Save changes" : "Add property"}
				</Button>
			</DialogFooter>
		</form>
	);
};

interface Props {
	target: OwnerProperty | "new" | null;
	onClose: () => void;
}

const HouseFormDialog = ({ target, onClose }: Props) => (
	<Dialog
		open={target !== null}
		onOpenChange={(open) => {
			if (!open) onClose();
		}}
	>
		<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
			{target !== null && (
				<HouseForm
					property={target === "new" ? null : target}
					onClose={onClose}
				/>
			)}
		</DialogContent>
	</Dialog>
);

export default HouseFormDialog;
