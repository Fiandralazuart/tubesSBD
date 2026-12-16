"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Bell, Eye, EyeOff, Loader2, Lock, UserRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import EmptyState from "@/src/components/common/EmptyState";
import { getInitials } from "@/src/lib/format";
import useProfile, { ProfileTab } from "./useProfile";

const TABS: { key: ProfileTab; label: string; icon: LucideIcon }[] = [
	{ key: "personal", label: "Personal information", icon: UserRound },
	{ key: "security", label: "Password & security", icon: Lock },
	{ key: "notifications", label: "Notifications", icon: Bell },
];

const inputClass =
	"h-12 rounded-xl border-slate-200 bg-white px-4 text-sm font-medium text-slate-900";

const FieldError = ({ message }: { message?: string }) =>
	message ? (
		<p className="text-xs font-medium text-red-500">{message}</p>
	) : null;

const PasswordInput = ({
	id,
	autoComplete,
	registration,
}: {
	id: string;
	autoComplete: string;
	registration: React.ComponentProps<typeof Input>;
}) => {
	const [visible, setVisible] = useState(false);

	return (
		<div className="relative">
			<Input
				id={id}
				type={visible ? "text" : "password"}
				autoComplete={autoComplete}
				className={cn(inputClass, "pr-12")}
				{...registration}
			/>

			<button
				type="button"
				onClick={() => setVisible((prev) => !prev)}
				aria-label={visible ? "Hide password" : "Show password"}
				className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600"
			>
				{visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
			</button>
		</div>
	);
};

const ProfileView = () => {
	const {
		tab,
		setTab,
		userName,
		isLoading,
		isProfileError,
		profileForm,
		isPendingProfile,
		handleSaveProfile,
		handleCancelProfile,
		passwordForm,
		isPendingPassword,
		handleChangePassword,
	} = useProfile();

	const {
		register,
		formState: { errors, isDirty },
	} = profileForm;

	const {
		register: registerPassword,
		formState: { errors: passwordErrors },
	} = passwordForm;

	return (
		<div className="space-y-8">
			<div className="grid items-start gap-6 lg:grid-cols-[250px_1fr]">
				{/* TABS */}
				<nav
					aria-label="Profile sections"
					className="flex gap-2 overflow-x-auto lg:flex-col"
				>
					{TABS.map(({ key, label, icon: Icon }) => (
						<button
							key={key}
							type="button"
							onClick={() => setTab(key)}
							aria-current={tab === key ? "page" : undefined}
							className={cn(
								"flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-colors",
								tab === key
									? "bg-blue-50 text-blue-600"
									: "text-slate-500 hover:bg-white hover:text-slate-900",
							)}
						>
							<Icon size={18} />
							{label}
						</button>
					))}
				</nav>

				{/* CONTENT */}
				<div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_4px_24px_rgba(15,23,42,0.05)] sm:p-9">
					{tab === "personal" && (
						<form onSubmit={handleSaveProfile} noValidate>
							<div className="flex items-center gap-6">
								<div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-600">
									{getInitials(userName)}
								</div>

								<div>
									<h2 className="font-(family-name:--font-manrope) text-xl font-extrabold text-slate-900">
										{userName}
									</h2>
									<p className="mt-0.5 text-sm text-slate-500">Tenant</p>

									<button
										type="button"
										onClick={() =>
											toast.info("Profile photo upload isn't available yet.")
										}
										className="mt-2 text-xs font-semibold text-blue-600 hover:text-blue-700"
									>
										Change profile photo
									</button>
								</div>
							</div>

							{isProfileError && (
								<p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
									We couldn&apos;t load your complete profile, so some details
									(like phone number and address) may be empty.
								</p>
							)}

							<div className="my-8 border-t border-slate-100" />

							{isLoading ? (
								<div className="space-y-5">
									<Skeleton className="h-12 w-full rounded-xl" />
									<Skeleton className="h-12 w-full rounded-xl" />
									<Skeleton className="h-28 w-full rounded-xl" />
								</div>
							) : (
								<div className="grid gap-5 sm:grid-cols-2">
									<div className="space-y-2">
										<Label
											htmlFor="nama"
											className="text-[13px] font-semibold text-slate-700"
										>
											Full name
										</Label>
										<Input
											id="nama"
											autoComplete="name"
											className={inputClass}
											{...register("nama")}
										/>
										<FieldError message={errors.nama?.message} />
									</div>

									<div className="space-y-2">
										<Label
											htmlFor="surel"
											className="text-[13px] font-semibold text-slate-700"
										>
											Email address
										</Label>
										<Input
											id="surel"
											type="email"
											autoComplete="email"
											className={inputClass}
											{...register("surel")}
										/>
										<FieldError message={errors.surel?.message} />
									</div>

									<div className="space-y-2">
										<Label
											htmlFor="no_telepon"
											className="text-[13px] font-semibold text-slate-700"
										>
											Phone number
										</Label>
										<Input
											id="no_telepon"
											type="tel"
											autoComplete="tel"
											className={inputClass}
											{...register("no_telepon")}
										/>
										<FieldError message={errors.no_telepon?.message} />
									</div>

									<div className="space-y-2">
										<Label
											htmlFor="role"
											className="text-[13px] font-semibold text-slate-700"
										>
											Role
										</Label>
										<Input
											id="role"
											value="Penyewa"
											readOnly
											disabled
											className={inputClass}
										/>
									</div>

									<div className="space-y-2 sm:col-span-2">
										<Label
											htmlFor="alamat"
											className="text-[13px] font-semibold text-slate-700"
										>
											Address
										</Label>
										<Textarea
											id="alamat"
											autoComplete="street-address"
											className="min-h-28 rounded-xl border-slate-200 px-4 py-3 text-sm font-medium text-slate-900"
											{...register("alamat")}
										/>
										<FieldError message={errors.alamat?.message} />
									</div>
								</div>
							)}

							<div className="mt-8 flex justify-end gap-3 border-t border-slate-100 pt-6">
								<Button
									type="button"
									variant="outline"
									onClick={handleCancelProfile}
									disabled={!isDirty || isPendingProfile}
									className="h-11 rounded-xl px-6 font-semibold"
								>
									Cancel
								</Button>

								<Button
									type="submit"
									disabled={!isDirty || isPendingProfile}
									className="h-11 rounded-xl bg-blue-600 px-6 font-semibold text-white hover:bg-blue-700"
								>
									{isPendingProfile && (
										<Loader2 className="mr-2 size-4 animate-spin" />
									)}
									Save changes
								</Button>
							</div>
						</form>
					)}

					{tab === "security" && (
						<form onSubmit={handleChangePassword} noValidate>
							<h2 className="font-(family-name:--font-manrope) text-xl font-extrabold text-slate-900">
								Password &amp; security
							</h2>

							<p className="mt-1 text-sm text-slate-500">
								Use a strong password that you don&apos;t use on other sites.
							</p>

							<div className="my-8 border-t border-slate-100" />

							<div className="max-w-md space-y-5">
								<div className="space-y-2">
									<Label
										htmlFor="current"
										className="text-[13px] font-semibold text-slate-700"
									>
										Current password
									</Label>
									<PasswordInput
										id="current"
										autoComplete="current-password"
										registration={registerPassword("current")}
									/>
									<FieldError message={passwordErrors.current?.message} />
								</div>

								<div className="space-y-2">
									<Label
										htmlFor="next"
										className="text-[13px] font-semibold text-slate-700"
									>
										New password
									</Label>
									<PasswordInput
										id="next"
										autoComplete="new-password"
										registration={registerPassword("next")}
									/>
									<FieldError message={passwordErrors.next?.message} />
								</div>

								<div className="space-y-2">
									<Label
										htmlFor="confirm"
										className="text-[13px] font-semibold text-slate-700"
									>
										Confirm new password
									</Label>
									<PasswordInput
										id="confirm"
										autoComplete="new-password"
										registration={registerPassword("confirm")}
									/>
									<FieldError message={passwordErrors.confirm?.message} />
								</div>
							</div>

							<div className="mt-8 flex justify-end gap-3 border-t border-slate-100 pt-6">
								<Button
									type="button"
									variant="outline"
									onClick={() => passwordForm.reset()}
									disabled={isPendingPassword}
									className="h-11 rounded-xl px-6 font-semibold"
								>
									Cancel
								</Button>

								<Button
									type="submit"
									disabled={isPendingPassword}
									className="h-11 rounded-xl bg-blue-600 px-6 font-semibold text-white hover:bg-blue-700"
								>
									{isPendingPassword && (
										<Loader2 className="mr-2 size-4 animate-spin" />
									)}
									Update password
								</Button>
							</div>
						</form>
					)}

					{tab === "notifications" && (
						<EmptyState
							icon={Bell}
							title="Notification preferences"
							description="Choose how you want to be notified about your rental requests. This feature is coming soon."
						/>
					)}
				</div>
			</div>
		</div>
	);
};

export default ProfileView;
