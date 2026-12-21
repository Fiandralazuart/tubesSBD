import environment from "@/src/config/environment";
import authServices from "@/src/services/auth.service";
import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const authOptions: NextAuthOptions = {
	session: {
		strategy: "jwt",
		maxAge: 60 * 60 * 24,
	},

	secret: environment.SECRET,

	providers: [
		CredentialsProvider({
			name: "Credentials",

			credentials: {
				surel: {
					label: "Email",
					type: "email",
				},
				password: {
					label: "Password",
					type: "password",
				},
			},

			async authorize(credentials) {
				if (!credentials?.surel || !credentials?.password) {
					return null;
				}

				try {
					console.log("Login NextAuth:", credentials.surel);

					const response = await authServices.login({
						surel: credentials.surel,
						password: credentials.password,
					});

					console.log("Status backend:", response.status);
					console.log("Meta backend:", response.data.meta);

					const { token, user } = response.data.data;

					if (!token || !user) {
						return null;
					}

					return {
						id: String(user.id_pengguna),
						name: user.nama,
						email: user.surel,
						role: user.peran,
						accessToken: token,
					};
				} catch (error: any) {
					console.error(
						"NextAuth Login Error:",
						error.response?.status,
						error.response?.data ?? error.message,
					);

					return null;
				}
			},
		}),
	],

	callbacks: {
		async jwt({ token, user, trigger, session }) {
			if (user) {
				token.id = user.id;
				token.role = user.role;
				token.accessToken = user.accessToken;
			}

			// Dipanggil dari useSession().update() setelah profil diperbarui
			if (trigger === "update" && session) {
				if (typeof session.name === "string") token.name = session.name;
				if (typeof session.email === "string") token.email = session.email;
			}

			return token;
		},

		async session({ session, token }) {
			if (session.user) {
				session.user.id = token.id as string;
				session.user.role = token.role as "ADMIN" | "PEMILIK" | "PENYEWA";

				session.user.accessToken = token.accessToken as string;
			}

			return session;
		},
	},

	pages: {
		signIn: "/auth/login",
	},

	debug: process.env.NODE_ENV === "development",
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
