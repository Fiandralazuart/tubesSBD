"use client";

import { MoreHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import DataTable from "@/src/components/common/DataTable";
import useDebounce from "@/src/components/hooks/useDebounce";
import useQueryParams from "@/src/components/hooks/useQueryParams";

import { COLUMN_USER } from "./User.constant";
import useUser from "./useUser";
import { User } from "@/src/types/user";

const UsersView = () => {
	const { dataUser, meta, isLoadingUser, create, update, remove } = useUser();

	const { search, limit, updateQuery } = useQueryParams();

	const debounce = useDebounce();

	const openEditUser = (user: User) => {
		const role = window.prompt(
			"Role baru (ADMIN, PEMILIK, PENYEWA)",
			user.role,
		);

		if (
			role === "ADMIN" ||
			role === "PEMILIK" ||
			role === "PENYEWA"
		) {
			update.mutate({ id: user.id, payload: { peran: role } });
		}
	};

	const renderCell = (user: User, key: keyof User | "actions") => {
		switch (key) {
			case "name":
				return (
					<div className="flex items-center gap-3">
						<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-600">
							{user.name
								.split(" ")
								.slice(0, 2)
								.map((word) => word[0])
								.join("")
								.toUpperCase()}
						</div>

						<div className="min-w-0">
							<p className="font-medium text-slate-900">{user.name}</p>
							<p className="truncate text-sm text-muted-foreground">
								{user.email}
							</p>
						</div>
					</div>
				);

			case "role": {
				const roleStyle = {
					ADMIN: "border-violet-200 bg-violet-50 text-violet-700",
					PEMILIK: "border-blue-200 bg-blue-50 text-blue-700",
					PENYEWA: "border-slate-200 bg-slate-50 text-slate-700",
				};

				const roleLabel = {
					ADMIN: "Admin",
					PEMILIK: "Pemilik",
					PENYEWA: "Penyewa",
				};

				return (
					<div className="text-center">
						<Badge variant="outline" className={roleStyle[user.role]}>
							{roleLabel[user.role]}
						</Badge>
					</div>
				);
			}

			case "createdAt":
				return (
					<div className="text-sm text-slate-500">
						{new Date(user.createdAt).toLocaleDateString("id-ID", {
							day: "2-digit",
							month: "short",
							year: "numeric",
						})}
					</div>
				);

			case "actions":
				return (
					<div className="flex justify-center">
						<DropdownMenu>
							<DropdownMenuTrigger className="inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-accent hover:text-accent-foreground">
								<MoreHorizontal className="h-4 w-4" />
							</DropdownMenuTrigger>

							<DropdownMenuContent align="end">
								<DropdownMenuItem
									onClick={() => openEditUser(user)}
								>
									Edit
								</DropdownMenuItem>

								<DropdownMenuItem
									onClick={() => {
										if (window.confirm(`Hapus ${user.name}?`)) {
											remove.mutate(user.id);
										}
									}}
									className="text-red-600 focus:text-red-600"
								>
									Delete
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				);

			default:
				return String(user[key] ?? "-");
		}
	};

	return (
		<>
			<section className="mb-8 sm:mb-10">
				<p className="text-xs font-bold tracking-[0.16em] text-blue-700 sm:text-sm">
					ADMIN WORKSPACE <span className="mx-1 text-slate-400">/</span>{" "}
					USER MANAGEMENT
				</p>
				<h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">
					Users
				</h1>
				<p className="mt-3 max-w-2xl text-base text-slate-500 sm:text-lg">
					Manage user accounts, roles, and access across RentHouse.
				</p>
			</section>

			<DataTable
				title="User directory"
				description="Browse and manage the accounts registered on RentHouse."
				data={dataUser ?? []}
				columns={COLUMN_USER}
				renderCell={renderCell}
				loading={isLoadingUser}
				search={search}
				searchPlaceholder="Search by name or email..."
				onSearch={(value) =>
					debounce(() => {
						updateQuery({
							search: value,
							page: 1,
						});
					}, 500)
				}
				addLabel="Add user"
				onAdd={() => {
					const name = window.prompt("Nama lengkap");
					const email = window.prompt("Email");
					const phone = window.prompt("Nomor telepon");
					const password = window.prompt("Password minimal 8 karakter");
					const role = window.prompt(
						"Role (ADMIN, PEMILIK, PENYEWA)",
						"PENYEWA",
					);

					if (
						name &&
						email &&
						phone &&
						password &&
						(role === "ADMIN" ||
							role === "PEMILIK" ||
							role === "PENYEWA")
					) {
						create.mutate({
							nama: name,
							surel: email,
							no_telepon: phone,
							kata_sandi: password,
							peran: role,
						});
					}
				}}
				totalData={meta?.totalData}
				page={meta?.page ?? 1}
				totalPage={meta?.totalPage ?? 1}
				limit={limit}
				onLimitChange={(value) =>
					updateQuery({
						limit: value,
						page: 1,
					})
				}
				onPageChange={(page) =>
					updateQuery({
						page,
					})
				}
			/>
		</>
	);
};

export default UsersView;
