import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

export const { auth: middleware } = NextAuth(authConfig);
export default middleware;

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/((?!api/auth|api/surveys/token|surveys|_next/static|_next/image|favicon|auth).*)",
  ],
};
