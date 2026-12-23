"use client";

import { useState } from "react";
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

import { User as UserType } from "@/src/types/user";

import { COLUMN_USER } from "./User.constant";
import useUser from "./useUser";
import AddUserModal from "./addUserModal";
import EditUserModal from "./editUserModal";
import DeleteUserModal from "./deleteUserModal";

const UsersView = () => {
	const { search, page, limit, updateQuery } = useQueryParams();
	const debounce = useDebounce();

	const { dataUser, meta, isLoadingUser } = useUser({
		search,
		page,
		limit,
	});

	const [openAddModal, setOpenAddModal] = useState(false);
	const [openEditModal, setOpenEditModal] = useState(false);
	const [openDeleteModal, setOpenDeleteModal] = useState(false);
	const [selectedUser, setSelectedUser] = useState<UserType | null>(null);

	const handleEditUser = (user: UserType) => {
		setSelectedUser(user);
		setOpenEditModal(true);
	};

	const handleDeleteUser = (user: UserType) => {
		setSelectedUser(user);
		setOpenDeleteModal(true);
	};

	const renderCell = (user: UserType, key: keyof UserType | "actions") => {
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
								<DropdownMenuItem onClick={() => handleEditUser(user)}>
									Edit
								</DropdownMenuItem>

								<DropdownMenuItem
									onClick={() => handleDeleteUser(user)}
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
					ADMIN WORKSPACE <span className="mx-1 text-slate-400">/</span>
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
				onAdd={() => setOpenAddModal(true)}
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
				onPageChange={(value) =>
					updateQuery({
						page: value,
					})
				}
			/>

			<AddUserModal open={openAddModal} onOpenChange={setOpenAddModal} />

			<EditUserModal
				open={openEditModal}
				onOpenChange={setOpenEditModal}
				user={selectedUser}
			/>

			<DeleteUserModal
				open={openDeleteModal}
				onOpenChange={setOpenDeleteModal}
				id={selectedUser?.id ?? ""}
				name={selectedUser?.name ?? ""}
			/>
		</>
	);
};

export default UsersView;
