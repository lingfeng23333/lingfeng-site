"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";
import Wallpaper from "./Wallpaper";

export default function SiteFrame({ children, footer }: {
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const path = usePathname();
  if (path === "/bangumi" || path.startsWith("/bangumi/")) {
    return <div className="diary">{children}{footer}</div>;
  }
  return (
    <>
      <Wallpaper />
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
      {footer}
    </>
  );
}
