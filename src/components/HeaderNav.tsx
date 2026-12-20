"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const links = [
  { key: "navNews", href: "/lajme" },
  { key: "navHistory", href: "/historia" },
  { key: "navGallery", href: "/galeria" },
  { key: "navMap", href: "/harta" },
  { key: "navSearch", href: "/kerko", mobileOnly: true },
  { key: "navContribute", href: "/kontribuo" },
] as const;

export function HeaderNav() {
  const pathname = usePathname();
  const t = useTranslations("Header");
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setIsOpen(false), [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  return (
    <nav className={`main-nav${isOpen ? " menu-open" : ""}`} aria-label={t("navAria")}>
      <button
        ref={toggleRef}
        className="menu-toggle"
        type="button"
        aria-expanded={isOpen}
        aria-controls="primary-navigation"
        aria-label={isOpen ? t("navMenuClose") : t("navMenuOpen")}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="menu-toggle-lines" aria-hidden="true"><i /><i /></span>
        <span>{isOpen ? t("navMenuClose") : t("navMenuOpen")}</span>
      </button>
      <div className="nav-panel" id="primary-navigation" data-open={isOpen}>
        <ul>
          {links.map(({ key, href }) => {
            const isActive = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href} className={href === "/kontribuo" || href === "/kerko" ? "mobile-nav-only" : undefined}>
                <Link
                  href={href}
                  className={isActive ? "active" : undefined}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setIsOpen(false)}
                >
                  {t(key)}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
