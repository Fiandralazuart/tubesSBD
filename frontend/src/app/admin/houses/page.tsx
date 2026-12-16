import type { Metadata } from "next";
import PropertiesView from "@/src/components/view/Admin/House";

export const metadata: Metadata = {
	title: "Properties",
};

export default function PropertiesPage() {
	return <PropertiesView />;
}
