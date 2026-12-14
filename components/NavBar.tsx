"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/", label: "首頁試算" },
  { href: "/blog", label: "知識庫" },
  { href: "/tools", label: "實用工具" },
  { href: "/diary", label: "照顧日記" },
  { href: "/search", label: "資源搜尋" },
];

export default function NavBar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 bg-headerbg backdrop-blur-xl border-b border-hairline">
      <div className="max-w-5xl lg:max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-[17px] text-ink hover:opacity-80 transition-opacity min-h-[44px]">
          <Image src="/logo-mark.svg" alt="CarePilot 長照領航員 Logo" width={24} height={24} className="rounded-[7px]" priority />
          <span>CarePilot <span className="font-semibold">長照試算</span></span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden sm:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center px-3 min-h-[44px] text-[14px] font-medium transition-colors ${
                  isActive
                    ? "text-brand underline underline-offset-8 decoration-2"
                    : "text-ink2 hover:text-ink"
                }`}
              >
                <span>{link.label}</span>
              </Link>
            );
          })}
          <Link
            href="/#calculator"
            className="ml-3 px-5 min-h-[44px] inline-flex items-center rounded-full bg-brand text-white text-[14px] font-semibold hover:bg-brandstrong transition-colors"
          >
            立即試算
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          className="sm:hidden w-11 h-11 flex flex-col items-center justify-center gap-[5px]"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "關閉選單" : "開啟選單"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          <div className="w-5 h-0.5 bg-ink transition-all" />
          <div className="w-5 h-0.5 bg-ink transition-all" />
          <div className="w-5 h-0.5 bg-ink transition-all" />
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div id="mobile-menu" className="sm:hidden border-t border-hairline px-4 pb-4" role="navigation" aria-label="行動版選單">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center min-h-[52px] text-[16px] font-medium border-b border-hairline ${
                  isActive ? "text-brand" : "text-ink"
                }`}
              >
                <span>{link.label}</span>
              </Link>
            );
          })}
          <Link
            href="/#calculator"
            onClick={() => setMenuOpen(false)}
            className="mt-4 flex items-center justify-center rounded-full px-4 min-h-[52px] text-[16px] font-semibold text-white bg-brand"
          >
            立即試算
          </Link>
        </div>
      )}
    </nav>
  );
}
