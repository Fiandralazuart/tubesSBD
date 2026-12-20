import type { Metadata } from "next";

import ProfileView from "@/src/components/view/Tenant/Profile";

export const metadata: Metadata = {
	title: "Profile Settings",
};

export default function TenantProfilePage() {
	return <ProfileView />;
}
