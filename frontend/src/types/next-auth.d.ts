import NextAuth, { DefaultSession } from "next-auth";

type UserRole = "ADMIN" | "PEMILIK" | "PENYEWA";

declare module "next-auth" {
	interface User {
		id: string;
		role: UserRole;
		accessToken: string;
	}

	interface Session {
		user: {
			id: string;
			role: UserRole;
			accessToken: string;
		} & DefaultSession["user"];
	}
}

declare module "next-auth/jwt" {
	interface JWT {
		id?: string;
		role?: UserRole;
		accessToken?: string;
	}
}
