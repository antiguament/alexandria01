"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Home, Search, User, MessageSquare } from "lucide-react";

export function TabBar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const isPublicRoute =
    pathname === "/" ||
    pathname.startsWith("/auth/") ||
    pathname.startsWith("/admin/");

  if (pathname === "/" || isPublicRoute) return null;
  if (!session?.user) return null;

  const tabs = [
    { href: "/dashboard", label: "Inicio", icon: Home },
    { href: "/explorar", label: "Buscar", icon: Search },
    { href: "/mi-progreso", label: "Perfil", icon: User },
    { href: "/chat", label: "Asistente", icon: MessageSquare },
  ];

  return (
    <nav className="fixed bottom-3 left-3 right-3 z-50 mx-auto max-w-lg">
      <div className="flex items-center justify-around rounded-2xl border border-zinc-800/40 bg-[#12121a]/95 px-2 py-1 shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-2xl">
        {tabs.map((tab) => {
          const isActive =
            tab.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(tab.href);
          const Icon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-5 py-2 transition-all ${
                isActive
                  ? "text-[#FFD600]"
                  : "text-zinc-600 hover:text-zinc-400"
              }`}
            >
              <Icon
                size={20}
                className={isActive ? "drop-shadow-[0_0_6px_rgba(255,214,0,0.4)]" : ""}
              />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
