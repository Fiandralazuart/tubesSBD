import type { LucideIcon } from "lucide-react";

import {
	LayoutDashboard,
	Users,
	House,
	ClipboardList,
	Activity,
	ShieldCheck,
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
		label: "User Management",
		href: "/admin/users",
		icon: Users,
	},
	{
		key: "houses",
		label: "Property Management",
		href: "/admin/houses",
		icon: House,
	},
	{
		key: "rentals",
		label: "Rental Management",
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
		label: "My Properties",
		href: "/owner/houses",
		icon: House,
	},
	{
		key: "rentals",
		label: "Rental Requests",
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
		label: "Explore Properties",
		href: "/tenant/explore",
		icon: Search,
	},
	{
		key: "history",
		label: "Rental History",
		href: "/tenant/history",
		icon: History,
	},
	{
		key: "profile",
		label: "My Profile",
		href: "/tenant/profile",
		icon: UserRound,
	},
];
