"use client";

import { MoreHorizontal } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import DataTable from "@/src/components/common/DataTable";
import { COLUMN_USER } from "./User.constant";
import useDebounce from "@/src/components/hooks/useDebounce";
import useQueryParams from "@/src/components/hooks/useQueryParams";
import useUser from "./useUser";
import { User } from "@/src/types/user";

const UsersView = () => {
	const { dataUser, meta, refetchUser, isLoadingUser } = useUser();

	const { search, limit, updateQuery } = useQueryParams();

	const debounce = useDebounce();

	const [openAddUser, setOpenAddUser] = useState(false);
	const [openDeleteUser, setOpenDeleteUser] = useState(false);
	const [editUserOpen, setEditUserOpen] = useState(false);
	const [selectedUser, setSelectedUser] = useState<User | null>(null);
	const [editRole, setEditRole] = useState<User["role"]>("PENYEWA");
	const [accountStatus, setAccountStatus] = useState<
		"Active" | "Inactive"
	>("Active");
	const [editRoleOpen, setEditRoleOpen] = useState(false);

	const openEditUser = (user: User) => {
		setSelectedUser(user);
		setEditUserOpen(true);
		setEditRole(user.role);
		setAccountStatus("Active");
		setEditRoleOpen(false);
	};

	const closeEditUser = () => {
		setEditUserOpen(false);
		setSelectedUser(null);
		setEditRoleOpen(false);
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
										setSelectedUser(user);
										setOpenDeleteUser(true);
									}}
									className="text-red-600"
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
				onAdd={() => setOpenAddUser(true)}
				totalData={meta?.totalData}
				page={meta?.page}
				totalPage={meta?.totalPage}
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

			<Dialog
				open={editUserOpen}
				onOpenChange={(open) => {
					if (!open) {
						closeEditUser();
					}
				}}
			>
				<DialogContent
					showCloseButton={false}
					className="max-w-[520px] rounded-[26px] p-7 sm:p-8"
				>
					<DialogHeader>
						<DialogTitle className="text-3xl font-extrabold tracking-tight">
							Edit user
						</DialogTitle>
						<DialogDescription className="text-base font-medium text-slate-900">
							{selectedUser?.name}
						</DialogDescription>
					</DialogHeader>

					<div className="space-y-5">
						<div>
							<p className="text-sm font-semibold text-slate-900">
								Role
							</p>
							<p className="mt-2 text-base text-slate-700">
								{editRole}
							</p>
							<Button
								type="button"
								variant="outline"
								onClick={() => setEditRoleOpen((open) => !open)}
								className="mt-3 h-11 rounded-full px-5"
							>
								Change role
							</Button>

							{editRoleOpen && (
								<div className="mt-3 grid grid-cols-3 gap-2">
									{(
										[
											["ADMIN", "Admin"],
											["PEMILIK", "Pemilik"],
											["PENYEWA", "Penyewa"],
										] as const
									).map(([value, label]) => (
										<Button
											key={value}
											type="button"
											variant={
												editRole === value
													? "default"
													: "outline"
											}
											onClick={() => setEditRole(value)}
											className="rounded-full"
										>
											{label}
										</Button>
									))}
								</div>
							)}
						</div>

						<div>
							<p className="text-sm font-semibold text-slate-900">
								Account status
							</p>
							<p className="mt-2 text-base text-slate-700">
								{accountStatus}
							</p>
							<Button
								type="button"
								variant="outline"
								onClick={() =>
									setAccountStatus((status) =>
										status === "Active"
											? "Inactive"
											: "Active",
									)
								}
								className="mt-3 h-11 rounded-full px-5"
							>
								Change status
							</Button>
						</div>
					</div>

					<DialogFooter className="mx-0 mb-0 flex-col items-start gap-3 border-0 bg-transparent p-0 sm:flex-col">
						<Button
							type="button"
							onClick={closeEditUser}
							className="h-11 w-fit rounded-full bg-[#2158f5] px-6 text-sm font-semibold text-white hover:bg-[#1749df]"
						>
							Save account
						</Button>
						<Button
							type="button"
							variant="outline"
							onClick={closeEditUser}
							className="h-11 w-fit rounded-full px-6"
						>
							Cancel
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* <AddUserModal
				open={openAddUser}
				onOpenChange={setOpenAddUser}
				refetchUser={refetchUser}
			/>

			<DeleteUserModal
				open={openDeleteUser}
				onOpenChange={setOpenDeleteUser}
				refetchUser={refetchUser}
				id={selectedUser?.id_pengguna ?? ""}
				name={selectedUser?.nama ?? ""}
			/> */}
		</>
	);
};

export default UsersView;
