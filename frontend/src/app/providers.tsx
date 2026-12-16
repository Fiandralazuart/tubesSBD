"use client";

import { ReactNode, useState } from "react";
import { ThemeProvider } from "next-themes";
import { SessionProvider } from "next-auth/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";

export function Providers({ children }: { children: ReactNode }) {
	const [queryClient] = useState(() => new QueryClient());

	return (
		<SessionProvider>
			<QueryClientProvider client={queryClient}>
				<ThemeProvider attribute="class" defaultTheme="light" enableSystem>
					{children}
					<Toaster richColors position="top-right" />
				</ThemeProvider>
			</QueryClientProvider>
		</SessionProvider>
	);
}
