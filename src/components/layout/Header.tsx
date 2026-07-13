"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { LogOut, Search, User, Crown } from "lucide-react";

function LaurelLogo() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex size-8 items-center justify-center">
        <Crown size={20} className="text-[#FFD600]" />
      </div>
      <span className="text-base font-bold tracking-wider text-white">
        ALEXANDRIA
      </span>
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAuth = !!session?.user;
  const isPublicRoute =
    pathname === "/" ||
    pathname.startsWith("/auth/") ||
    pathname.startsWith("/admin/login");
  const isAdminRoute = pathname.startsWith("/admin");

  if (isPublicRoute && !isAuth) {
    return (
      <header className="sticky top-0 z-50 border-b border-zinc-800/30 bg-[#0a0a0f]/90 backdrop-blur-2xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/">
            <LaurelLogo />
          </Link>
          <nav className="flex items-center gap-3">
            <Link
              href="/auth/signin"
              className="rounded-lg border border-zinc-700/50 px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition-all hover:border-zinc-600 hover:text-white"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/auth/register"
              className="rounded-lg bg-[#FFD600] px-3.5 py-1.5 text-xs font-bold text-black transition-all hover:bg-[#FFE44D]"
            >
              Registrarse
            </Link>
          </nav>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800/30 bg-[#0a0a0f]/90 backdrop-blur-2xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href={isAdminRoute ? "/admin/dashboard" : "/dashboard"}>
          <LaurelLogo />
        </Link>

        <nav className="flex items-center gap-3">
          {isAdminRoute ? (
            <>
              <Link
                href="/admin/dashboard"
                className={`text-xs font-medium transition-colors ${
                  pathname === "/admin/dashboard"
                    ? "text-[#FFD600]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Curaduría
              </Link>
              <Link
                href="/admin"
                className={`text-xs font-medium transition-colors ${
                  pathname === "/admin"
                    ? "text-[#FFD600]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Gestión
              </Link>
            </>
          ) : null}

          <div className="flex items-center gap-2 border-l border-zinc-800/50 pl-3">
            <button className="flex size-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:text-white">
              <Search size={17} />
            </button>
            {session?.user?.image ? (
              <img
                src={session.user.image}
                alt=""
                className="size-7 rounded-full ring-1 ring-zinc-700"
              />
            ) : (
              <div className="flex size-7 items-center justify-center rounded-full bg-zinc-800 text-xs font-medium text-zinc-300 ring-1 ring-zinc-700">
                <User size={14} />
              </div>
            )}
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="flex size-8 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:text-zinc-300"
              title="Cerrar sesión"
            >
              <LogOut size={15} />
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
