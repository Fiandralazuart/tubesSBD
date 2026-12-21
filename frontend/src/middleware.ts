import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import environment from "./config/environment";

const dashboardByRole: Record<string, string> = {
	ADMIN: "/admin/dashboard",
};

export async function middleware(request: NextRequest) {
	const { pathname } = request.nextUrl;

	const token = await getToken({
		req: request,
		secret: environment.SECRET,
	});

	// Halaman autentikasi
	const isAuthPage = pathname === "/auth/login";

	// Jika sudah login, arahkan ke dashboard sesuai role
	if (isAuthPage && token) {
		const role = token.role as string;
		const dashboard = dashboardByRole[role];

		if (dashboard) {
			return NextResponse.redirect(new URL(dashboard, request.url));
		}
	}

	// Proteksi halaman dashboard
	const isProtectedPage = pathname.startsWith("/admin");

	// Jika belum login, arahkan ke halaman login
	if (isProtectedPage && !token) {
		const url = new URL("/auth/login", request.url);

		url.searchParams.set("callbackUrl", pathname + request.nextUrl.search);

		return NextResponse.redirect(url);
	}

	// Proteksi halaman ADMIN
	if (pathname.startsWith("/admin")) {
		if (token?.role !== "ADMIN") {
			return NextResponse.redirect(
				new URL(
					dashboardByRole[token?.role as string] ?? "/auth/login",
					request.url,
				),
			);
		}

		if (pathname === "/admin") {
			return NextResponse.redirect(
				new URL("/admin/dashboard", request.url),
			);
		}
	}

	return NextResponse.next();
}

export const config = {
	matcher: [
		"/auth/login",
		"/admin/:path*",
	],
};
