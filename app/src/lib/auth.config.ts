import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe auth config — no Prisma, no Node.js APIs.
 * Used in middleware for JWT verification only.
 */
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/auth/login",
  },
  session: { strategy: "jwt" },
  providers: [], // providers added in auth.ts (Node.js only)
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isPublicPath =
        nextUrl.pathname.startsWith("/api/auth") ||
        nextUrl.pathname.startsWith("/api/surveys/token") ||
        nextUrl.pathname.startsWith("/surveys") ||
        nextUrl.pathname.startsWith("/auth") ||
        nextUrl.pathname === "/" ||
        nextUrl.pathname.startsWith("/_next") ||
        nextUrl.pathname === "/favicon.ico";

      if (isPublicPath) return true;
      if (isLoggedIn) return true;
      // Redirect to login
      return false;
    },
  },
};
