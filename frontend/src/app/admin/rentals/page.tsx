import type { Metadata } from "next";
import RentalsView from "@/src/components/view/Admin/Rental";

export const metadata: Metadata = {
	title: "Rentals",
};

export default function RentalsPage() {
	return <RentalsView />;
}
