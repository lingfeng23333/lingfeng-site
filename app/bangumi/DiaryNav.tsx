"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUp, ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { nav } from "@/components/Header";

export function Plane() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 44" fill="none">
      <path d="M2 17 46 2 30 41 18 27Z" fill="#448bfc"/>
      <path d="m2 17 14 6L46 2Z" fill="#74caff"/>
      <path d="m16 23 2 14 4-11L46 2Z" fill="#285cce"/>
      <path d="m18 37 9-6-5-5Z" fill="#82caff"/>
      <path d="M16 23 46 2 22 26Z" fill="white"/>
    </svg>
  );
}

export default function DiaryNav({ name, profile }: { name: string; profile: string }) {
  const [night, setNight] = useState(false);
  const [open, setOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 650);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const frame = requestAnimationFrame(() => {
      onScroll();
      try { setNight(localStorage.getItem("diary-theme") === "night"); } catch {}
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header className="diary-nav" data-night={night}>
      <div className="diary-width nav-inner">
        <Link className="diary-logo" href="/"><Plane />风起之地</Link>
        <nav aria-label="站点导航" id="diary-nav-links" data-open={open}>
          {nav.map(({ href, label }) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}
              aria-current={href === "/bangumi" ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="diary-actions">
          <button type="button" className="icon-btn"
            aria-label={night ? "切换到日间" : "切换到夜间"}
            onClick={() => {
              setNight(!night);
              try { localStorage.setItem("diary-theme", night ? "day" : "night"); } catch {}
            }}>
            {night ? <Sun /> : <Moon />}
          </button>
          <a href={profile} target="_blank" rel="noreferrer" className="diary-profile" title={name + "的 Bangumi 主页"}>
            <Image src="/diary/avatar.webp" width="34" height="34" unoptimized alt="" />
            <span>{name}</span><ArrowUpRight size={15} />
          </a>
          <button type="button" className="icon-btn nav-toggle" aria-expanded={open}
            aria-controls="diary-nav-links" aria-label={open ? "关闭菜单" : "打开菜单"} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && <button className="nav-shade" onClick={() => setOpen(false)} aria-label="收起导航" />}
      {showTop && <button type="button" className="icon-btn back-top" aria-label="回到顶部"
        onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}>
        <ArrowUp />
      </button>}
    </header>
  );
}
