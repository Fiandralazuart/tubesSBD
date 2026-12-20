import type { Metadata } from "next";
import ActivityLogView from "@/src/components/view/Admin/ActivityLog";

export const metadata: Metadata = {
	title: "Activity log",
};

export default function ActivityLogsPage() {
	return <ActivityLogView />;
}
