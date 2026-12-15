import type { LucideIcon } from "lucide-react";

import {
	LayoutDashboard,
	Users,
	House,
	ClipboardList,
	Activity,
	ShieldCheck,
	Database,
	HardDrive,
	Search,
	History,
	UserRound,
} from "lucide-react";

export interface SidebarItem {
	key: string;
	label: string;
	href: string;
	icon: LucideIcon;
}

export const adminSidebar: SidebarItem[] = [
	{
		key: "dashboard",
		label: "Dashboard",
		href: "/admin/dashboard",
		icon: LayoutDashboard,
	},
	{
		key: "users",
		label: "Manajemen Pengguna",
		href: "/admin/users",
		icon: Users,
	},
	{
		key: "houses",
		label: "Manajemen Properti",
		href: "/admin/houses",
		icon: House,
	},
	{
		key: "rentals",
		label: "Manajemen Penyewaan",
		href: "/admin/rentals",
		icon: ClipboardList,
	},
	{
		key: "activity-logs",
		label: "Activity Logs",
		href: "/admin/activity-logs",
		icon: Activity,
	},
	{
		key: "database-security",
		label: "Database Security",
		href: "/admin/database-security",
		icon: ShieldCheck,
	},
	{
		key: "backup",
		label: "Backup & Recovery",
		href: "/admin/backup",
		icon: HardDrive,
	},
];

export const ownerSidebar: SidebarItem[] = [
	{
		key: "dashboard",
		label: "Dashboard",
		href: "/owner/dashboard",
		icon: LayoutDashboard,
	},
	{
		key: "houses",
		label: "Properti Saya",
		href: "/owner/houses",
		icon: House,
	},
	{
		key: "rentals",
		label: "Permintaan Penyewaan",
		href: "/owner/rentals",
		icon: ClipboardList,
	},
];

export const tenantSidebar: SidebarItem[] = [
	{
		key: "dashboard",
		label: "Dashboard",
		href: "/tenant/dashboard",
		icon: LayoutDashboard,
	},
	{
		key: "explore",
		label: "Cari Properti",
		href: "/tenant/explore",
		icon: Search,
	},
	{
		key: "rentals",
		label: "Penyewaan Saya",
		href: "/tenant/rentals",
		icon: ClipboardList,
	},
	{
		key: "history",
		label: "Riwayat Penyewaan",
		href: "/tenant/history",
		icon: History,
	},
	{
		key: "profile",
		label: "Profil Saya",
		href: "/tenant/profile",
		icon: UserRound,
	},
];
