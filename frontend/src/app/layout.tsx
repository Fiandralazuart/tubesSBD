import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
	subsets: ["latin"],
	variable: "--font-renthouse",
	display: "swap",
});

export const metadata: Metadata = {
	title: "RentHouse",
	description: "Smart Online Booking",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="id" suppressHydrationWarning>
			<body className={inter.variable}>
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
