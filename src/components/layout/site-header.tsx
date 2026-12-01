"use client";

import { BrandMark } from "@/components/auth/auth-brand-panel";
import { Button, buttonVariants } from "@/components/ui/button";
import type { SessionUser } from "@/lib/auth/session";
import { cn } from "@/lib/utils";
import { Loader2, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

interface SiteHeaderProps {
  user: SessionUser | null;
}

export function SiteHeader({ user }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  if (pathname?.startsWith("/auth")) {
    return null;
  }

  const fullName = user ? `${user.firstName} ${user.lastName}` : "";
  const avatarUrl = user
    ? `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(fullName)}`
    : "";

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await fetch("/api/v1/sign-out", {
        method: "POST",
      });
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 transition-opacity hover:opacity-85"
        >
          <BrandMark className="size-8" />
          <span className="text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
            engageAI
          </span>
        </Link>

        {user ? (
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-3">
              <img
                src={avatarUrl}
                alt={fullName}
                width={36}
                height={36}
                className="size-9 rounded-full border border-slate-200 bg-slate-100 object-cover"
              />
              <div className="hidden min-w-0 flex-col sm:flex">
                <span className="truncate text-sm font-medium leading-tight text-slate-900">
                  {fullName}
                </span>
                <span className="truncate text-xs leading-tight text-slate-500">
                  {user.email}
                </span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="h-9 rounded-lg border-slate-200 bg-white px-3 text-slate-700 shadow-none hover:bg-slate-50 hover:text-slate-900"
            >
              {isSigningOut ? (
                <Loader2 className="size-3.5 animate-spin" strokeWidth={1.75} />
              ) : (
                <LogOut className="size-3.5" strokeWidth={1.75} />
              )}
              <span>Sair</span>
            </Button>
          </div>
        ) : (
          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/auth/sign-up"
              className="px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              Criar conta
            </Link>
            <Link
              href="/auth/sign-in"
              className={cn(
                buttonVariants({ size: "sm" }),
                "h-9 rounded-lg bg-slate-900 px-4 text-sm font-medium text-slate-50 shadow-none transition-all hover:bg-slate-800 active:scale-[0.985]",
              )}
            >
              Entrar
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
