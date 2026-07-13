import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const isLoggedIn = !!session;

  const protectedUserRoutes = [
    "/dashboard",
    "/explorar",
    "/mi-progreso",
    "/ruta/",
    "/video/",
  ];

  const needsUserAuth = protectedUserRoutes.some((route) =>
    pathname === route || pathname.startsWith(route + "/")
  );

  if (needsUserAuth && !isLoggedIn) {
    const signInUrl = new URL("/auth/signin", req.url);
    return NextResponse.redirect(signInUrl);
  }

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    if (!isLoggedIn) {
      const adminLoginUrl = new URL("/admin/login", req.url);
      return NextResponse.redirect(adminLoginUrl);
    }
    if (session?.user && session.user.role !== "admin") {
      const signInUrl = new URL("/auth/signin", req.url);
      return NextResponse.redirect(signInUrl);
    }
  }
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/explorar/:path*",
    "/mi-progreso/:path*",
    "/ruta/:path*",
    "/video/:path*",
    "/admin/:path*",
    "/chat/:path*",
  ],
};
