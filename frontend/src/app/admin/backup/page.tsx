import type { Metadata } from "next";
import BackupView from "@/src/components/view/Admin/Backup";

export const metadata: Metadata = {
	title: "Backup & recovery",
};

export default function BackupPage() {
	return <BackupView />;
}
