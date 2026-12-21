import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import environment from "./config/environment";

const dashboardByRole: Record<string, string> = {
	ADMIN: "/admin/dashboard",
	PEMILIK: "/owner/dashboard",
	PENYEWA: "/tenant/dashboard",
};

export async function middleware(request: NextRequest) {
	const { pathname } = request.nextUrl;

	const token = await getToken({
		req: request,
		secret: environment.SECRET,
	});

	// Halaman autentikasi
	const isAuthPage =
		pathname === "/auth/login" || pathname === "/auth/register";

	// Jika sudah login, arahkan ke dashboard sesuai role
	if (isAuthPage && token) {
		const role = token.role as string;
		const dashboard = dashboardByRole[role];

		if (dashboard) {
			return NextResponse.redirect(new URL(dashboard, request.url));
		}
	}

	// Proteksi halaman dashboard
	const isProtectedPage =
		pathname.startsWith("/admin") ||
		pathname.startsWith("/owner") ||
		pathname.startsWith("/tenant");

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

	// Proteksi halaman PEMILIK
	if (pathname.startsWith("/owner")) {
		if (token?.role !== "PEMILIK") {
			return NextResponse.redirect(
				new URL(
					dashboardByRole[token?.role as string] ?? "/auth/login",
					request.url,
				),
			);
		}

		if (pathname === "/owner") {
			return NextResponse.redirect(new URL("/owner/dashboard", request.url));
		}
	}

	// Proteksi halaman PENYEWA
	if (pathname.startsWith("/tenant")) {
		if (token?.role !== "PENYEWA") {
			return NextResponse.redirect(
				new URL(
					dashboardByRole[token?.role as string] ?? "/auth/login",
					request.url,
				),
			);
		}

		if (pathname === "/tenant") {
			return NextResponse.redirect(new URL("/tenant/dashboard", request.url));
		}
	}

	return NextResponse.next();
}

export const config = {
	matcher: [
		"/auth/login",
		"/auth/register",
		"/admin/:path*",
		"/owner/:path*",
		"/tenant/:path*",
	],
};
